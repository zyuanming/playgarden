// SPDX-License-Identifier: GPL-3.0-only
import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { captureErrors } from "./helpers";

const cityKey = "playgarden:retro:sram:ucity:v1-full";
const bigKey = "playgarden:retro:sram:big2small:v1";
const preferredSha =
  "9422ee2ca7b7ea1d46b58b2a429fff3f354dfd3e732dee1e7ae6220f148ce6e0";

test("µCity: build and restore a road in slot 5, real two-finger pan, existing cartridge survives", async ({
  page,
  context,
}, info) => {
  test.setTimeout(135_000);
  const mobile = info.project.name === "mobile";
  if (mobile) await page.setViewportSize({ width: 360, height: 800 });
  const errors = captureErrors(page);
  const remote: string[] = [];
  page.on("request", (req) => {
    if (
      req.url().startsWith("http") &&
      new URL(req.url()).hostname !== "127.0.0.1"
    )
      remote.push(req.url());
  });
  await page.addInitScript(() => {
    const proof = { varyingBuffers: 0 };
    Reflect.set(window, "__cityAudio", proof);
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (
      ...args: Parameters<typeof start>
    ) {
      const left = this.buffer?.getChannelData(0);
      if (left?.some((value) => value !== left[0])) proof.varyingBuffers++;
      return start.apply(this, args);
    };
  });

  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const wait = (ms: number) => page.waitForTimeout(ms);
  const canvas = page.locator(".retro-bezel canvas");
  const directions = {
    ArrowLeft: "左",
    ArrowRight: "右",
    ArrowUp: "上",
    ArrowDown: "下",
  };
  const labels: Record<string, string> = {
    ...directions,
    Enter: "Start",
    ShiftRight: "Select",
    z: "A",
    x: "B",
  };
  async function press(key: string, delay = 175) {
    if (mobile) await btn(labels[key]).tap();
    else await page.keyboard.press(key, { delay: 68 });
    await wait(delay);
  }
  async function repeat(key: string, n: number) {
    for (let i = 0; i < n; i++) await press(key);
  }
  async function boot() {
    await btn("启动原版")[mobile ? "tap" : "click"]();
    await expect(btn("Start")).toBeEnabled();
  }
  const read = (storageKey: string) =>
    page.evaluate((key) => localStorage.getItem(key), storageKey);
  const crop = (x: number, y: number, w: number, h: number) =>
    canvas.evaluate(
      (el, [x, y, w, h]) =>
        Array.from(
          (el as HTMLCanvasElement).getContext("2d")!.getImageData(x, y, w, h)
            .data,
        ),
      [x, y, w, h],
    );
  const shade = async () => {
    const data = await crop(0, 24, 160, 101);
    let colored = 0;
    for (let i = 0; i < data.length; i += 4)
      if (data[i] + data[i + 1] + data[i + 2] > 60) colored++;
    return colored / (data.length / 4);
  };
  const mapReady = () =>
    expect.poll(shade, { timeout: 18_000 }).toBeGreaterThan(0.56);
  const menuReady = () => expect.poll(shade).toBeLessThan(0.15);

  // A genuine pre-existing Big2Small File A, made through the first-board route.
  await page.goto("?game=big2small");
  await boot();
  await wait(1500);
  await press("Enter", 700);
  const emptyA = await crop(72, 96, 73, 7);
  await press("z", 4800);
  await press("z", 2450);
  await press("z");
  await expect.poll(async () => (await read(bigKey))?.slice(0, 2)).toBe("01");
  await wait(950);
  for (let i = 0; i < 6; i++) await press("z", 900);
  await press("ArrowRight", 1450);
  await press("ArrowUp", 1450);
  await press("ArrowRight", 1400);
  for (let i = 0; i < 9 && !(await read(bigKey))?.startsWith("0701"); i++)
    await press("z", 650);
  const big = await read(bigKey);
  expect(big?.slice(0, 4)).toBe("0701");
  expect(big).toHaveLength(16384);
  expect(await read(cityKey)).toBeNull();
  await btn("返回游戏大厅")[mobile ? "tap" : "click"]();
  await expect(canvas).toHaveCount(0);

  await page.goto("?game=ucity");
  const rom = page.waitForResponse((r) =>
    r.url().endsWith("/retro/ucity/ucity.gbc"),
  );
  await boot();
  expect(
    createHash("sha256")
      .update(await (await rom).body())
      .digest("hex"),
  ).toBe(preferredSha);
  await wait(1000);
  await press("Enter", 550);
  await repeat("ArrowDown", 2);
  await press("z", 600); // Scenario chooser, starting at Rock River
  const imageId = async (x: number, y: number, w: number, h: number) =>
    createHash("sha256")
      .update(Buffer.from(await crop(x, y, w, h)))
      .digest("hex");
  // The ROM fades to black while drawing previews. Check the original text
  // pixels before sending the next button, rather than racing the fade.
  await expect
    .poll(() => imageId(40, 6, 80, 11))
    .toBe("358bf23bda0eb2970d84b10a0278720cc4274d1bb23097230f58ef4805711cc7");
  await wait(1000);
  await press("ArrowLeft", 600); // Wrap to Newdale
  await expect
    .poll(() => imageId(90, 22, 64, 9))
    .toBe("5e71b2e8d4c239db29b5f108ac400960f99e018ead3f6a20bed5b583f4dcba8b");
  await wait(1000);
  await press("z", 800);
  await mapReady();
  await wait(450);
  await press("Enter", 550);
  await menuReady();
  await repeat("ArrowDown", 6);
  await press("z", 550); // Use the original in-game simulation pause
  await press("Enter", 560);
  await mapReady();
  const ground = await crop(42, 66, 4, 4);
  if (mobile) await press("ShiftRight", 510);
  else {
    // Let the original map finish its menu-close transition before Select.
    await wait(300);
    await page.keyboard.press("ShiftRight", { delay: 150 });
    await wait(510);
  }
  await repeat("ArrowDown", 2);
  await press("z", 490); // Road, first item in Road/Train/Power group
  await repeat("ArrowLeft", 4); // Open land, Newdale tile (27, 31)
  await press("z", 700);
  const road = await crop(42, 66, 4, 4);
  expect(road).not.toEqual(ground);
  await canvas.screenshot({ path: info.outputPath("newdale-road.png") });
  if (mobile)
    await page.screenshot({ path: info.outputPath("newdale-360.png") });
  await press("x", 500); // End construction
  await press("Enter", 550);
  await menuReady();
  await repeat("ArrowDown", 7);
  await press("z", 1050); // Save Game
  await press("ArrowRight", 630); // Second page, first row = slot 5
  await press("z", 200);
  const bank = 4 * 8192;
  await expect
    .poll(async () => (await read(cityKey))?.slice(bank * 2, bank * 2 + 8))
    .toBe("42544359");
  const city = await read(cityKey);
  expect(city).toHaveLength(262144); // The preferred 16×8 KiB save layout
  const sram = Buffer.from(city!, "hex");
  let checksum = 0;
  for (const byte of sram.subarray(bank + 6, bank + 8192))
    checksum = (((checksum >>> 1) | (checksum << 15)) + byte) & 0xffff;
  expect(sram.readUInt16LE(bank + 4)).toBe(checksum);
  expect([34, 38]).toContain(sram[bank + 4096 + 31 * 64 + 27]);
  expect(await read(bigKey)).toBe(big);
  expect(
    await page.evaluate(
      () =>
        (Reflect.get(window, "__cityAudio") as { varyingBuffers: number })
          .varyingBuffers,
    ),
  ).toBeGreaterThan(0);

  await page.reload();
  await boot();
  await wait(1000);
  await press("Enter", 550);
  await press("z", 1200); // Load Game
  await press("ArrowRight", 700);
  await press("z", 700); // Original slot 5
  await mapReady();
  await wait(500);
  expect(await crop(42, 66, 4, 4)).toEqual(road);
  await canvas.screenshot({ path: info.outputPath("restored-newdale.png") });

  // Two real touch pointers, not sequential button taps. Desktop uses a key chord.
  const beforePan = await crop(0, 1, 144, 43);
  if (mobile) {
    await page.locator(".retro-controls").scrollIntoViewIfNeeded();
    const [left, right] = await Promise.all([
      btn("B").boundingBox(),
      btn("右").boundingBox(),
    ]);
    const point = (b: NonNullable<typeof left>, id: number) => ({
      x: b.x + b.width / 2,
      y: b.y + b.height / 2,
      id,
    });
    const a = point(left!, 11),
      b = point(right!, 12);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [a],
    });
    await wait(120);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [a, b],
    });
    await wait(310);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cdp.detach();
  } else {
    await page.keyboard.down("x");
    await wait(120);
    await page.keyboard.down("ArrowRight");
    await wait(310);
    await page.keyboard.up("ArrowRight");
    await page.keyboard.up("x");
  }
  await wait(500);
  const afterPan = await crop(0, 1, 144, 43);
  expect(afterPan.filter((p, i) => p !== beforePan[i]).length).toBeGreaterThan(
    350,
  );
  await press("ArrowRight", 420);
  const afterCursor = await crop(0, 1, 144, 43);
  expect(afterCursor.filter((p, i) => p !== afterPan[i]).length).toBeLessThan(
    300,
  );
  expect(await read(bigKey)).toBe(big);

  if (mobile) {
    // Changing site audio must preserve a held native B + direction chord
    // until both original touch pointers actually lift.
    const cdp = await context.newCDPSession(page);
    const point = async (name: string, id: number) => {
      const box = (await btn(name).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
    };
    const mapRegion = () => crop(0, 1, 144, 43);
    const difference = (a: number[], b: number[]) =>
      a.filter((byte, i) => byte !== b[i]).length;
    try {
      await page.locator(".retro-controls").scrollIntoViewIfNeeded();
      for (const [direction, muteControl, changedControl] of [
        ["左", "静音", "开启声音"],
        ["右", "开启声音", "静音"],
      ]) {
        const b = await point("B", 31);
        const d = await point(direction, 32);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [b],
        });
        await wait(65);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [b, d],
        });
        await wait(130);
        const beforeToggle = await mapRegion();
        // Click the header without releasing the in-flight touch chord.
        await btn(muteControl).evaluate((el) => (el as HTMLButtonElement).click());
        await expect(btn(changedControl)).toBeVisible();
        await wait(120);
        expect(difference(beforeToggle, await mapRegion())).toBeGreaterThan(1000);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await wait(250);
        const released = await mapRegion();
        await wait(250);
        // Native water/cursor animation can change a few bytes; a stuck
        // camera pan moves most of this region (thousands of bytes).
        expect(difference(released, await mapRegion())).toBeLessThan(700);
      }
    } finally {
      await cdp.detach();
    }
    await canvas.screenshot({ path: info.outputPath("ucity-mute-finger-up.png") });
  }

  await page.goto("?game=big2small");
  await boot();
  await wait(1500);
  await press("Enter", 700);
  expect(await crop(72, 96, 73, 7)).not.toEqual(emptyA);
  expect(await read(bigKey)).toBe(big);
  expect((await read(cityKey))?.slice(bank * 2, (bank + 8192) * 2)).toBe(
    city!.slice(bank * 2, (bank + 8192) * 2),
  );
  expect(remote).toEqual([]);
  expect(errors).toEqual([]);
});
