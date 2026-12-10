// SPDX-License-Identifier: GPL-3.0-only
import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { captureErrors } from "./helpers";

const ROM = "3607412031c8287cf878299ce96e581e85b852dde703806343b95576fa3ff1a9";
const originalTitle = 2777230917; // Full author v0.08 instructions frame in the pinned core.
const keys = ["playgarden:retro:sram:big2small:v1", "playgarden:retro:sram:ucity:v1-full"];
const values = ["19".repeat(8192), "31".repeat(131072)];
const moves = {
  up: [0, -1, "上", "ArrowUp"],
  down: [0, 1, "下", "ArrowDown"],
  left: [-1, 0, "左", "ArrowLeft"],
  right: [1, 0, "右", "ArrowRight"],
} as const;
type Direction = keyof typeof moves;
type Cell = [number, number];

test("author's demo, directed tutorial clear, two-cell jump and no storage side effects", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 840 });
  const errors = captureErrors(page);
  const external: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http") && new URL(r.url()).hostname !== "127.0.0.1") external.push(r.url());
  });
  await page.addInitScript(({ keys, values }) => {
    const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
    for (let i = 0; i < keys.length; i++) {
      if (get.call(localStorage, keys[i]) === null) set.call(localStorage, keys[i], values[i]);
    }
    const proof = { reads: [] as string[], writes: [] as string[], audible: 0 };
    Reflect.set(window, "__libbetProof", proof);
    Storage.prototype.getItem = function (k) {
      if (k.startsWith("playgarden:retro:sram:")) proof.reads.push(k);
      return get.call(this, k);
    };
    Storage.prototype.setItem = function (k, v) {
      if (k.startsWith("playgarden:retro:sram:")) proof.writes.push(k);
      return set.call(this, k, v);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const samples = this.buffer?.getChannelData(0);
      if (samples?.some(x => x !== samples[0])) proof.audible++;
      return start.apply(this, args);
    };
  }, { keys, values });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const boot = () => button("启动原版")[isMobile ? "tap" : "click"]();
  const canvas = page.getByLabel("Libbet and the Magic Floor 游戏画面");
  const screen = (height = 0) => canvas.evaluate((el, height) => {
    const frame = (el as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, 160, 144).data;
    const rgb = (x: number, y: number) => {
      const n = (y * 160 + x) * 4;
      return frame[n] * 65536 + frame[n + 1] * 256 + frame[n + 2];
    };
    let hash = 2166136261;
    for (const b of frame) hash = Math.imul(hash ^ b, 16777619);
    const corner = rgb(0, 0);
    // Native CGB palette and visible generated tiles. No ROM state is injected.
    const top = (9 - height) * 8;
    const shades = Array.from({ length: height }, (_, y) => Array.from({ length: 2 }, (_, x) => {
      let green = 0, gray = 0, blue = 0, white = 0;
      for (let v = 3; v < 13; v++) for (let u = 2; u < 14; u++) {
        const c = rgb(64 + 16 * x + u, top + 16 * y + v);
        if (c === 0x90d890 || c === 0x309030) green++;
        if (c === 0x505050) gray++;
        if (c === 0x202080) blue++;
        if (c === 0xf8f8f8) white++;
      }
      return green >= 12 ? 2 : gray >= 10 ? 1 : blue >= 3 ? 0 : white >= 15 ? 3 : -1;
    }));
    let nx = 0, ny = 0, n = 0;
    for (let y = Math.max(0, top - 5); y < top + height * 16; y++) for (let x = 64; x < 96; x++) {
      if (rgb(x, y) === 0xf8f858) { nx += x; ny += y; n++; }
    }
    const cell = n ? [Math.floor((nx / n - 64) / 16), Math.floor((ny / n - top) / 16)] : null;
    return { hash: hash >>> 0, corner, shades, cell, demo: corner === 0x787878 && rgb(42, 10) !== corner };
  }, height);
  async function press(label: string, key: string) {
    if (isMobile) {
      const target = button(label);
      await target.scrollIntoViewIfNeeded();
      const box = (await target.boundingBox())!;
      const cdp = await page.context().newCDPSession(page);
      try {
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 }],
        });
        await page.waitForTimeout(120);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } finally {
        await cdp.detach();
      }
    } else await page.keyboard.press(key, { delay: 120 });
  }
  const start = () => press("Start", "Enter");
  const waitTitle = () => expect.poll(async () => (await screen()).hash, { timeout: 17000 }).toBe(originalTitle);
  const position = (height: number) => expect.poll(async () => (await screen(height)).cell);
  const step = async (direction: Direction, cell: Cell, height: number) => {
    await press(moves[direction][2], moves[direction][3]);
    // Wait for the native roll's ready frame before sending another direction.
    // Twenty ROM frames can take longer than wall 1/3 s on a busy browser.
    await page.waitForTimeout(680);
    await position(height).toEqual(cell);
  };
  const add = ([x, y]: Cell, d: Direction, n = 1): Cell => [x + moves[d][0] * n, y + moves[d][1] * n];

  await page.goto("/?game=libbet");
  const download = page.waitForResponse((r) => r.url().endsWith("/retro/libbet/libbet.gb"));
  await boot();
  expect(createHash("sha256").update(await (await download).body()).digest("hex")).toBe(ROM);
  await waitTitle();
  await press("Select", "ShiftRight");
  await expect.poll(async () => (await screen()).demo, { timeout: 9000 }).toBe(true);
  await page.screenshot({ path: info.outputPath("libbet-demo.png") });
  await start();
  await waitTitle();

  await start();
  await expect.poll(async () => {
    const f = await screen(2);
    return f.corner === 0x787878 && new Set(f.shades.flat()).size === 4 && f.shades.flat().every(v => v >= 0);
  }, { timeout: 9000 }).toBe(true);
  const floor = (await screen(2)).shades;
  let at: Cell = [1, 1];
  await position(2).toEqual(at);
  const next = (floor[1][1] + 1) % 4;
  const goesUp = floor[0][1] === next;
  expect(goesUp || floor[1][0] === next).toBe(true);
  const first: Direction = goesUp ? "up" : "left";
  at = add(at, first);
  await step(first, at, 2);
  // The same edge does not permit the reverse when it changes shade.
  const reverse = goesUp ? "down" : "right";
  await step(reverse, at, 2);
  const rest: Direction[] = goesUp ? ["left", "down", "right", "up"] : ["up", "right", "down", "left", "up", "right"];
  for (const dir of rest) {
    at = add(at, dir);
    await step(dir, at, 2);
  }
  expect(at).toEqual([1, 0]);
  await page.screenshot({ path: info.outputPath("libbet-tutorial-open.png") });
  await press("上", "ArrowUp");
  // The first exit is proven by the actual next 2×7 generated floor and its reset home.
  await expect.poll(async () => {
    const f = await screen(7);
    return f.corner === 0x787878 && f.shades.flat().every(v => v >= 0);
  }, { timeout: 12000 }).toBe(true);
  await position(7).toEqual([1, 6]);

  const nextFloor = (await screen(7)).shades;
  const valid = ([x, y]: Cell, [nx, ny]: Cell) =>
    nx >= 0 && nx < 2 && ny >= 0 && ny < 7 && ((nextFloor[ny][nx] - nextFloor[y][x]) & 3) < 2;
  const directions = Object.keys(moves) as Direction[];
  const queue: {cell: Cell; roll: Direction[]}[] = [{ cell: [1, 6], roll: [] }];
  const visited = new Set(["1,6"]);
  let jump: {cell: Cell; roll: Direction[]; dir: Direction; landing: Cell} | undefined;
  for (const cur of queue) {
    for (const dir of directions) {
      const landing = add(cur.cell, dir, 2);
      if (valid(cur.cell, landing) && directions.some(d =>
        valid(landing, add(landing, d)) || valid(landing, add(landing, d, 2)))) {
        jump = { ...cur, dir, landing };
        break;
      }
      const to = add(cur.cell, dir);
      if (valid(cur.cell, to) && !visited.has(to.join(","))) {
        visited.add(to.join(","));
        queue.push({ cell: to, roll: [...cur.roll, dir] });
      }
    }
    if (jump) break;
  }
  expect(jump, "the revealed second floor offers an accessible two-cell landing").toBeDefined();
  let walker: Cell = [1, 6];
  for (const dir of jump!.roll) {
    walker = add(walker, dir);
    await step(dir, walker, 7);
  }
  expect(walker).toEqual(jump!.cell);
  await page.waitForTimeout(250);
  const [,,directionLabel, arrow] = moves[jump!.dir];
  if (isMobile) {
    await page.locator(".retro-controls").scrollIntoViewIfNeeded();
    const a = await button("A").boundingBox();
    const d = await button(directionLabel).boundingBox();
    expect(a && d).toBeTruthy();
    const touch = (rect: NonNullable<typeof a>, id: number) => ({
      x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, id,
    });
    const session = await page.context().newCDPSession(page);
    const firstPoint = touch(a!, 1), second = touch(d!, 2);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [firstPoint] });
    await page.waitForTimeout(100);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [firstPoint, second] });
    await page.waitForTimeout(150);
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else {
    await page.keyboard.down("z");
    await page.waitForTimeout(100);
    await page.keyboard.press(arrow, { delay: 150 });
    await page.keyboard.up("z");
  }
  await page.waitForTimeout(780);
  await position(7).toEqual(jump!.landing);
  await page.screenshot({ path: info.outputPath("libbet-two-cell-jump.png") });

  const proof = () => page.evaluate(() => Reflect.get(window, "__libbetProof") as {
    reads: string[]; writes: string[]; audible: number;
  });
  const originalProof = await proof();
  expect(originalProof.audible).toBeGreaterThan(0);
  expect(originalProof.reads).toEqual([]);
  expect(originalProof.writes).toEqual([]);
  await page.reload();
  await boot();
  await waitTitle();
  const revived = await proof();
  expect(revived.reads).toEqual([]);
  expect(revived.writes).toEqual([]);
  expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), keys)).toEqual(values);
  await expect(page.locator(".retro-warning")).toHaveCount(0);
  await expect(page.getByLabel("选择关卡")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
