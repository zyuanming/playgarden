// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator } from "@playwright/test";
import { waterJugLevels, type WaterJugMove } from "../src/games/waterJugLogic";

test("Water Jug Lab preserves the original campaign and plays the new levels", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";
  if (mobile) await page.setViewportSize({ width: 360, height: 800 });
  const press = (loc: Locator) => mobile ? loc.tap() : loc.click();
  const original = Array.from({ length: 11 }, (_, i) => i);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript((completed) => {
    const key = "playgarden.progress.v2";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      version: 2, completed: { jugs: completed }, favorites: ["jugs"], muted: true, lastPlayed: "jugs",
    }));
  }, original);
  const board = page.locator(".water-jug-lab");
  const win = page.getByLabel("通关操作");
  const count = board.locator("[data-jug-moves]");
  const status = board.getByRole("status");
  async function open(number?: number) {
    await page.goto(`./?game=jugs${number ? "&level=" + number : ""}`);
    await expect(board).toBeVisible();
  }
  async function level(n: number) {
    await expect(page.locator(".game-main")).toHaveAttribute("data-level", String(n - 1));
    await expect(page.getByLabel("选择关卡").locator("option")).toHaveCount(100);
    await expect(board.locator(".tp-heading")).toContainText(`WATER JUG LAB · ${n} / 100`);
    await expect(board.locator(".tp-heading")).toContainText(waterJugLevels[n - 1].title);
  }
  async function action(move: WaterJugMove) {
    const jug = move.kind === "pour" ? move.from : move.jug;
    await press(board.locator(`[data-jug="${jug}"]`));
    const control = move.kind === "pour"
      ? board.locator(`[data-jug-action="pour"][data-jug-to="${move.to}"]`)
      : board.locator(`[data-jug-action="${move.kind}"]`);
    await expect(control).toBeEnabled();
    await press(control);
  }
  async function solve(n: number) {
    for (const move of waterJugLevels[n - 1].solution) await action(move);
    await expect(win).toContainText(`第 ${n} 关完成了`);
  }
  async function saved(levels: number[]) {
    await expect.poll(() => page.evaluate(() => {
      const p = JSON.parse(localStorage.getItem("playgarden.progress.v2")!);
      return [p.completed.jugs, p.favorites, p.muted];
    })).toEqual([levels, ["jugs"], true]);
  }
  await open();
  await level(12);
  await saved(original);
  await solve(12);
  await press(win.getByRole("button", { name: "下一关", exact: true }));
  await level(13);
  await solve(13);
  const through13 = [...original, 11, 12];
  await saved(through13);
  await page.reload();
  await level(14);

  await open(79);
  await level(79);
  await action({ kind: "pour", from: 1, to: 0 });
  await expect(count).toHaveText("1");
  await expect(board.locator("[data-jug]").nth(0)).toHaveAttribute("data-volume", "4");
  await press(page.getByRole("button", { name: "提示", exact: true }));
  await expect(status).toContainText(/最少还需 (?:[89]|\d{2,}) 步/);
  await saved(through13);
  await press(page.getByRole("button", { name: "撤销", exact: true }));
  await expect(count).toHaveText("0");
  await press(page.getByRole("button", { name: "提示", exact: true }));
  await expect(status).toContainText("最少还需 8 步");
  await expect(board.locator('[data-jug-from="2"][data-jug-to="0"]')).toHaveClass("tp-hinted");
  if (mobile) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator(".tp-heading").scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("water-jug-l79-touch.png"), fullPage: true, animations: "disabled" });
  }
  await solve(79);

  await open(100);
  await level(100);
  await solve(100);
  await expect(win.getByRole("button", { name: "返回大厅", exact: true })).toBeVisible();
  await saved([...through13, 78, 99]);
  expect(errors).toEqual([]);
});
