// SPDX-License-Identifier: GPL-3.0-only
import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { captureErrors } from "./helpers";

const save = "playgarden:retro:sram:big2small:v1";
const title = "?game=big2small";

test("original cartridge: input, real puzzle clear, audio and immediate SRAM restore", async ({
  page,
}, info) => {
  const touch = info.project.name === "mobile";
  if (touch) await page.setViewportSize({ width: 360, height: 800 });
  const errors = captureErrors(page);
  const unexpected: string[] = [];
  page.on("request", (req) => {
    if (
      new URL(req.url()).hostname !== "127.0.0.1" &&
      req.url().startsWith("http")
    )
      unexpected.push(req.url());
  });
  await page.addInitScript(() => {
    const proof = { buffers: 0, dynamic: 0 };
    Reflect.set(window, "__retroAudioEvidence", proof);
    const original = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (
      ...args: Parameters<typeof original>
    ) {
      if (this.buffer) {
        const channel = this.buffer.getChannelData(0);
        proof.buffers++;
        if (channel.some((s) => s !== channel[0])) proof.dynamic++;
      }
      return original.apply(this, args);
    };
  });

  const boot = () =>
    page.getByRole("button", { name: "启动原版" })[touch ? "tap" : "click"]();
  const canvas = page.locator(".retro-player canvas");
  const a = () => press("A", "z");
  async function press(button: string, key: string) {
    if (touch)
      await page.getByRole("button", { name: button, exact: true }).tap();
    else await page.keyboard.press(key, { delay: 65 });
  }
  const read = () => page.evaluate((key) => localStorage.getItem(key), save);
  const lines = () =>
    canvas.evaluate((element) => {
      const ctx = (element as HTMLCanvasElement).getContext("2d")!;
      const line = (row: number) =>
        Array.from(ctx.getImageData(72, row, 73, 7).data);
      return [line(96), line(104), line(112)];
    });
  await page.goto(title);
  const response = page.waitForResponse((r) =>
    r.url().endsWith("/retro/big2small/big2small.gb"),
  );
  await boot();
  expect(
    createHash("sha256")
      .update(await (await response).body())
      .digest("hex"),
  ).toBe("59c096333f93c12c8eb25a5fcffa2be15001abcd5d20b9a82c2bc2dae7e625b2");
  await expect(
    page.getByRole("button", { name: "Start", exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole("button", { name: "提示", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByLabel("选择关卡")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (Reflect.get(window, "__retroAudioEvidence") as { buffers: number })
            .buffers,
      ),
    )
    .toBeGreaterThan(0);
  // Start skips the original intro to the three-save title screen.
  await page.waitForTimeout(1500);
  await press("Start", "Enter");
  await page.waitForTimeout(700);
  const before = await lines();
  await a(); // select File A
  await page.waitForTimeout(4600); // original world-map opening walk
  await a(); // enter the Giant's Forest
  await page.waitForTimeout(2400); // fade and initial trail animation
  await a(); // choose Peanut Pathway
  await expect.poll(async () => (await read())?.slice(0, 2)).toBe("01");
  await page.waitForTimeout(900);
  for (let i = 0; i < 6; i++) {
    await a(); // three original intro cards; A is harmless with only Elle
    await page.waitForTimeout(900);
  }
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (Reflect.get(window, "__retroAudioEvidence") as { dynamic: number })
            .dynamic,
      ),
    )
    .toBeGreaterThan(0);
  await canvas.screenshot({ path: info.outputPath("peanut-pathway.png") });
  if (touch)
    await page.screenshot({ path: info.outputPath("360px-player.png") });
  // Author's reference solution: east, north, east. No emulator state injection.
  await press("右", "ArrowRight");
  await page.waitForTimeout(1450);
  await press("上", "ArrowUp");
  await page.waitForTimeout(1450);
  await press("右", "ArrowRight");
  await page.waitForTimeout(1200);
  for (let i = 0; i < 9 && !(await read())?.startsWith("0701"); i++) {
    await a(); // original victory dialogue before the ROM writes SRAM
    await page.waitForTimeout(650);
  }
  const cleared = await read();
  // Source layout: 40 status bytes, 80 BCD score bytes, puzzle index, magic.
  expect(cleared).toHaveLength(16384);
  expect(cleared!.slice(0, 4)).toBe("0701"); // first solved at par, second unlocked
  expect(cleared!.slice(80, 84)).toBe("0300"); // par is three moves
  expect(cleared!.slice(242, 244)).toBe("b2");
  expect(cleared!.slice(486, 488)).not.toBe("b2"); // File B still empty
  // Reload immediately after the original clear is saved, not after a flush timer.
  await page.reload();
  await boot();
  await expect(
    page.getByRole("button", { name: "Start", exact: true }),
  ).toBeEnabled();
  await page.waitForTimeout(1500);
  await press("Start", "Enter");
  await page.waitForTimeout(700);
  const restored = await lines();
  expect(restored[0]).not.toEqual(before[0]);
  expect(restored[1]).toEqual(before[1]);
  expect(restored[2]).toEqual(before[2]);
  expect(await read()).toBe(cleared);
  await page
    .getByRole("button", { name: "返回游戏大厅" })
    [touch ? "tap" : "click"]();
  await expect(canvas).toHaveCount(0);
  expect(await read()).toBe(cleared);
  expect(errors).toEqual([]);
  expect(unexpected).toEqual([]);
});
