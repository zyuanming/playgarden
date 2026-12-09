// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel } from "./helpers";

const game = "/?game=crayon-contraptions";
const key = "playgarden.crayon-contraptions.v1";
const frame = (page: Page) => page.frameLocator('iframe[title="Crayon Contraptions 原版工作台"]');
const native = (page: Page, name: string) => frame(page).getByRole("button", { name, exact: true });
const host = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const invoke = (target: Locator, touch: boolean) => touch ? target.tap() : target.click();
const ink = (page: Page) => frame(page).locator("#inkNum");
const board = (p: Page) => p.locator(".game-main");
const runMode = (p: Page) => frame(p).locator("#sheet");

async function enter(page: Page, n: number, touch: boolean) {
  await expect(page.locator(".crayon-game")).toHaveAttribute("data-crayon-ready", "true", { timeout: 17000 });
  await expect(board(page)).toHaveAttribute("data-level", String(n - 1));
  await expect(frame(page).locator("#lvlEyebrow")).toContainText(`${n} of 100`);
  const intro = native(page, "Let's draw");
  if (await intro.isVisible()) await invoke(intro, touch);
}

async function draw(page: Page, touch: boolean, points: [number, number][]) {
  const cv = frame(page).locator("#cv");
  await cv.scrollIntoViewIfNeeded();
  const rect = (await cv.boundingBox())!;
  const work: [number, number][] = [points[0]];
  for (let n = 1; n < points.length; n++) {
    const a = points[n - 1], b = points[n];
    for (let i = 1; i <= 16; i++) work.push([a[0] + (b[0] - a[0]) * i / 16, a[1] + (b[1] - a[1]) * i / 16]);
  }
  const xy = ([x,y]: [number,number]) => ({ x: rect.x + x / 16 * rect.width, y: rect.y + y / 9 * rect.height });
  if (touch) {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [xy(work[0])] });
    for (const p of work.slice(1)) await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [xy(p)] });
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else {
    const start = xy(work[0]);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    for (const p of work.slice(1)) {
      const v = xy(p);
      await page.mouse.move(v.x, v.y);
    }
    await page.mouse.up();
  }
}

test("real drawing, original win, preserved drafts, numbered native navigation, and red uphill crayon", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 840 });
  const errors = captureErrors(page), remote: string[] = [];
  page.on("request", r => {
    if (r.url().startsWith("http") && new URL(r.url()).hostname !== "127.0.0.1") remote.push(r.url());
  });
  await page.goto(game + "&level=1");
  await enter(page, 1, isMobile);
  await expect(page.locator('iframe[title*="Crayon"]')).toHaveAttribute("sandbox", "allow-scripts");
  await expect(frame(page).locator("#lvlName")).toHaveText("First Scribble");
  const initial = await ink(page).innerText();
  await draw(page, isMobile, [[3.7, 3.2], [11.75, 4.75]]);
  await expect(ink(page)).not.toHaveText(initial);
  await expect.poll(() => page.evaluate(k => {
    const raw = localStorage.getItem(k + ".round.0");
    return raw ? JSON.parse(raw).length : 0;
  }, key)).toBe(1);
  const used = await ink(page).innerText();
  await page.reload();
  await enter(page, 1, isMobile);
  await expect(ink(page)).toHaveText(used);
  expect(await page.evaluate(() => localStorage.getItem("cc-strokes"))).toBeNull();
  const localFonts = await frame(page).locator("html").evaluate(async () => {
    const a = await document.fonts.load('700 30px "Cabin Sketch"');
    const b = await document.fonts.load('30px "Patrick Hand"');
    return [a[0]?.status, b[0]?.status];
  });
  expect(localFonts).toEqual(["loaded", "loaded"]);
  await invoke(native(page, "Run the machine"), isMobile);
  await expect(frame(page).getByRole("dialog", { name: "Level complete" })).toBeVisible({ timeout: 23000 });
  await expect(page.getByText("第 1 关完成了！", { exact: true })).toBeVisible();
  const awarded = await page.evaluate(() => JSON.parse(localStorage.getItem("playgarden.progress.v2")!).completed["crayon-contraptions"]);
  expect(awarded).toEqual([0]);
  if (isMobile) await page.screenshot({ path: info.outputPath("crayon-original-win-360.png"), fullPage: true });
  await invoke(frame(page).getByRole("button", { name: /^Next level/ }), isMobile);
  await enter(page, 2, isMobile);

  await chooseLevel(page, 60);
  await enter(page, 61, isMobile);
  await expect(frame(page).locator("#lvlName")).toHaveText("Uphill Rocket");
  await expect(runMode(page)).toHaveAttribute("data-tool", "zoom");
  await draw(page, isMobile, [[13.284, 7.534], [11.264, 7.372], [5.214, 3.332]]);
  await invoke(native(page, "Run the machine"), isMobile);
  await expect(frame(page).getByRole("dialog", { name: "Level complete" })).toBeVisible({ timeout: 25000 });
  await expect(page.getByText("第 61 关完成了！", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(remote).toEqual([]);
  expect(errors).toEqual([]);
});

test("native live countdown and physics timer stop under host pause; exit does not leak progress", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 840 });
  const errors = captureErrors(page);
  await page.goto(game + "&level=41");
  await enter(page, 41, isMobile);
  await expect(frame(page).locator("#lvlName")).toHaveText("Rainy Day");
  await invoke(native(page, "Run the machine"), isMobile);
  await expect(runMode(page)).toHaveAttribute("data-mode", "count");
  await invoke(host(page, "暂停"), isMobile);
  await expect(frame(page).locator("html")).toHaveAttribute("data-playgarden-paused", "true");
  const digit = await frame(page).locator("#countdown").innerText();
  await page.waitForTimeout(3200);
  await expect(runMode(page)).toHaveAttribute("data-mode", "count");
  await expect(frame(page).locator("#countdown")).toHaveText(digit);
  await invoke(host(page, "继续游戏"), isMobile);
  await expect(runMode(page)).toHaveAttribute("data-mode", "run", { timeout: 6000 });
  const timer = frame(page).locator("#hud span").filter({ hasText: /^\d+:\d\d$/ });
  await expect(timer).toBeVisible();
  await invoke(host(page, "暂停"), isMobile);
  await expect(frame(page).locator("html")).toHaveAttribute("data-playgarden-paused", "true");
  const frozen = await timer.innerText();
  await page.waitForTimeout(1750);
  await expect(timer).toHaveText(frozen);
  if (isMobile) await page.screenshot({ path: info.outputPath("crayon-live-pause-360.png"), fullPage: true });
  await invoke(host(page, "继续游戏"), isMobile);
  await expect(timer).not.toHaveText(frozen, { timeout: 5000 });
  await invoke(host(page, "返回游戏大厅"), isMobile);
  await expect(page.locator('iframe[title*="Crayon"]')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("playgarden.progress.v2")!).completed["crayon-contraptions"])).toEqual([]);
  expect(errors).toEqual([]);
});
