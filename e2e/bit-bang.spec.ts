// SPDX-License-Identifier: GPL-3.0-only
import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { captureErrors } from "./helpers";

const title = "?game=bit-bang";
const ROM_HASH = "325c7174ee0829c60b8125ca7aeae01a7bc7166b1b03e6c37cc7f36ebe164c67";
const SOURCE_HASH = "5010079b23d33decc5a8b78711171fb81d82b2a19c2f795ac9df418fc4bfc6fb";
// Vite dev serves .gz as HTTP content encoding; the browser decodes it.
const UNGZIPPED_SOURCE_HASH = "fe604c942306c0ccc6572056493029773058d3bcec2a89b1e73ff2c476e81adf";
const keys = ["playgarden:retro:sram:big2small:v1", "playgarden:retro:sram:ucity:v1-full"];
const snapshots = ["19".repeat(8192), "31".repeat(131072)];
const digest = (s: Buffer | string) => createHash("sha256").update(s).digest("hex");

test("original Bit Bang opens, clears two puzzles with native controls, and never touches SRAM", async ({ page, request }, info) => {
  const mobile = info.project.name === "mobile";
  if (mobile) await page.setViewportSize({ width: 360, height: 800 });
  const errors = captureErrors(page);
  const offSite: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http") && new URL(r.url()).hostname !== "127.0.0.1") offSite.push(r.url());
  });
  await page.addInitScript(({ keys, snapshots }) => {
    const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
    for (let i = 0; i < keys.length; i++) {
      if (get.call(localStorage, keys[i]) === null) set.call(localStorage, keys[i], snapshots[i]);
    }
    const proof = { samples: [] as boolean[], reads: [] as string[], writes: [] as string[] };
    Reflect.set(window, "__bitBangProof", proof);
    Storage.prototype.getItem = function (name) {
      if (name.startsWith("playgarden:retro:sram:")) proof.reads.push(name);
      return get.call(this, name);
    };
    Storage.prototype.setItem = function (name, value) {
      if (name.startsWith("playgarden:retro:sram:")) proof.writes.push(name);
      return set.call(this, name, value);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const left = this.buffer?.getChannelData(0);
      const right = this.buffer?.getChannelData(1);
      if (left && right) {
        proof.samples.push(left.some((x) => x !== left[0]) || right.some((x) => x !== right[0]));
        if (proof.samples.length > 64) proof.samples.shift();
      }
      return start.apply(this, args);
    };
  }, { keys, snapshots });
  async function press(label: string, key: string) {
    if (mobile) await page.getByRole("button", { name: label, exact: true }).tap();
    else await page.keyboard.press(key, { delay: 65 });
  }
  const a = () => press("A", "x");
  const b = () => press("B", "z");
  const boot = () => page.getByRole("button", { name: "启动原版" })[mobile ? "tap" : "click"]();
  const canvas = page.getByLabel("Bit Bang 游戏画面");
  const audio = () => page.evaluate(() => (Reflect.get(window, "__bitBangProof") as { samples: boolean[] }).samples.slice(-6));
  const readTiles = (spec: [number, number, number]) => canvas.evaluate((e, [x, y, n]) => {
    const ctx = (e as HTMLCanvasElement).getContext("2d")!;
    const raw = ctx.getImageData(x * 8, y * 8, n * 8, 8).data;
    return Array.from({ length: n }, (_, t) => Array.from({ length: 8 }, (_, j) => {
      let value = 0;
      for (let i = 0; i < 8; i++) value = value * 2 + +(raw[(j * n * 8 + t * 8 + i) * 4] < 128);
      return value.toString(16).padStart(2, "0");
    }).join(""));
  }, spec);
  // Distinct 1-bit glyphs from the original frame buffer, not injected game state.
  const zero = "0000000000001818", one = "0018181818181818";
  const id = async () => (await readTiles([0, 0, 6])).map((t) => t === zero ? "0" : t === one ? "1" : ".").join("");
  const amount = () => readTiles([9, 7, 2]);
  const line = () => readTiles([0, 1, 6]);

  await page.goto(title);
  const received = page.waitForResponse((r) => r.url().endsWith("/retro/bit-bang/bit_bang.gb"));
  await boot();
  expect(digest(await (await received).body())).toBe(ROM_HASH);
  const source = await page.getByRole("link", { name: "下载游戏源码" }).getAttribute("href");
  const archive = await request.get(source!);
  expect(archive.ok()).toBe(true);
  expect(digest(await archive.body())).toBe(
    archive.headers()["content-encoding"] === "gzip" ? UNGZIPPED_SOURCE_HASH : SOURCE_HASH,
  );
  await expect(page.getByLabel("选择关卡")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "A", exact: true })).toBeEnabled();
  await expect.poll(async () => (await audio()).includes(true)).toBe(true);
  const titleTile = ["007f404040404040"];
  await expect.poll(() => readTiles([4, 1, 1])).toEqual(titleTile);
  await press("Start", "Enter");
  await press("Select", "Space");
  await expect.poll(async () => {
    const samples = await audio();
    return samples.length === 6 && samples.every((x) => !x);
  }).toBe(true);
  expect(await readTiles([4, 1, 1])).toEqual(titleTile);
  await press("Start", "Enter");
  await expect.poll(async () => (await audio()).includes(true)).toBe(true);
  await press("Select", "Space");

  await a(); // title -> normal mode
  await expect.poll(id).toBe("000000");
  await expect.poll(amount).toEqual([zero, zero]);
  expect((await line())[0]).toBe("00367f7f7f3e1c08");
  await press("上", "w");
  await a(); // +1, spends the only heart
  await expect.poll(amount).toEqual([zero, one]);
  await expect.poll(async () => (await line())[0]).toBe("001e33606060331e");
  await b(); // original resume after clear
  await expect.poll(id).toBe("000001");
  // In the second puzzle, B resets a live attempt, rather than exiting or advancing.
  await a();
  await expect.poll(amount).toEqual([zero, one]);
  await b();
  await expect.poll(amount).toEqual([zero, zero]);
  expect(await id()).toBe("000001");
  const release = () => page.waitForTimeout(85);
  await release();
  await a();
  await expect.poll(amount).toEqual([zero, one]);
  await release();
  await a();
  await expect.poll(amount).toEqual([one, zero]);
  await expect.poll(id).toBe("000010"); // original automatic progression after the clear
  await page.screenshot({ path: info.outputPath("bit-bang-board.png") });

  const changes = () => page.evaluate(() => {
    const { reads, writes } = Reflect.get(window, "__bitBangProof") as { reads: string[]; writes: string[] };
    return { reads, writes };
  });
  expect(await changes()).toEqual({ reads: [], writes: [] });
  await page.reload();
  await boot();
  await expect.poll(async () => await readTiles([4, 1, 1])).toEqual(titleTile);
  const proof = await page.evaluate((keys) => {
    const { reads, writes } = Reflect.get(window, "__bitBangProof") as { reads: string[]; writes: string[] };
    return { reads: [...reads], writes: [...writes], restored: keys.map((k) => localStorage.getItem(k)), storageKeys: Object.keys(localStorage) };
  }, keys);
  expect(proof.reads).toEqual([]);
  expect(proof.writes).toEqual([]);
  expect(proof.restored.map((s) => digest(s!))).toEqual(snapshots.map(digest));
  expect(proof.storageKeys.some((k) => k.includes("sram:bit-bang"))).toBe(false);
  await expect(page.locator(".retro-warning")).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(offSite).toEqual([]);
});
