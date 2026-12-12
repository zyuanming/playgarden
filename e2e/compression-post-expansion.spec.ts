// SPDX-License-Identifier: GPL-3.0-only
import { expect, test } from "@playwright/test";
import { compressionPostLevels } from "../src/games/compressionPostLevels";
import { postPacketKey } from "../src/games/compressionPostLogic";

test("Compression Post expands after old progress and preserves lossless play", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";
  if (mobile) await page.setViewportSize({ width: 360, height: 800 });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const id = "compression-post";
  await page.addInitScript(() => {
    const key = "playgarden.progress.v2";
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify({
        version: 2,
        completed: { "compression-post": Array.from({ length: 11 }, (_, i) => i) },
        favorites: ["compression-post"],
        muted: true,
        lastPlayed: "compression-post",
      }));
    }
  });
  const main = page.locator(".game-main");
  const board = page.locator("[data-compression-post]");
  const decoded = board.locator("[data-post-decoded]");
  const packet = (key: string) => board.locator('[data-post-packet="' + key + '"]');
  async function press(control: ReturnType<typeof page.locator>) {
    if (mobile) await control.tap();
    else await control.click();
  }
  async function open(level?: number) {
    await page.goto("./?game=" + id + (level === undefined ? "" : "&level=" + level));
    await expect(board).toBeVisible();
  }
  async function checkLevel(number: number) {
    await expect(main).toHaveAttribute("data-level", String(number - 1));
    await expect(page.getByLabel("选择关卡").locator("option")).toHaveCount(100);
    await expect(board.locator(".cp-exact-message strong")).toHaveText(compressionPostLevels[number - 1].message);
  }
  async function submit(number: number) {
    const level = compressionPostLevels[number - 1];
    for (const move of level.certificate) await press(packet(postPacketKey(move)));
    await expect(decoded).toHaveText(level.message);
    await expect(board).toHaveAttribute("data-post-cost", String(level.budget));
    await expect(board).toHaveAttribute("data-post-won", "true");
    await expect(page.getByLabel("通关操作")).toContainText("第 " + number + " 关完成了");
  }
  const ledger = () => page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem("playgarden.progress.v2")!);
    return { levels: p.completed["compression-post"], favorites: p.favorites, muted: p.muted };
  });
  async function checkSaved(levels: number[]) {
    await expect.poll(ledger).toEqual({ levels, favorites: [id], muted: true });
  }

  await open();
  const original = Array.from({ length: 11 }, (_, i) => i);
  await checkLevel(12);
  await checkSaved(original);
  await submit(12);
  const throughTwelve = [...original, 11];
  await checkSaved(throughTwelve);
  await press(page.getByRole("button", { name: "下一关", exact: true }));
  await checkLevel(13);
  for (const greedy of ["literal:6", "run:3", "literal:4"]) await press(packet(greedy));
  await expect(decoded).toHaveText("BFCBEEEEEDEDD");
  await expect(board).toHaveAttribute("data-post-cost", "15");
  await expect(board).toHaveAttribute("data-post-won", "false");
  await expect(board).toContainText("内容已完整，但成本超标");
  await checkSaved(throughTwelve);
  for (let i = 0; i < 3; i++) await press(board.locator("[data-post-undo]"));
  await expect(board).toHaveAttribute("data-post-cursor", "0");
  await submit(13);
  const throughThirteen = [...throughTwelve, 12];
  await checkSaved(throughThirteen);
  await page.reload();
  await checkLevel(14);

  await open(57);
  await checkLevel(57);
  await expect(board.getByRole("heading", { name: "连写包", exact: true })).toHaveCount(0);
  await submit(57);

  await open(100);
  await checkLevel(100);
  await expect(page).toHaveURL(/game=compression-post&level=100$/);
  if (mobile) {
    await expect.poll(() => page.evaluate(() => ({
      document: document.documentElement.scrollWidth <= innerWidth,
      workbench: Array.from(document.querySelectorAll(".cp-workbench,.cp-dictionary,.cp-options"))
        .every(element => element.scrollWidth <= element.clientWidth + 1),
    }))).toEqual({ document: true, workbench: true });
    await page.screenshot({ path: info.outputPath("compression-post-l100-touch.png"), fullPage: true, animations: "disabled" });
  }
  await submit(100);
  await expect(page.getByLabel("通关操作").getByRole("button", { name: "返回大厅", exact: true })).toBeVisible();
  await checkSaved([...throughThirteen, 56, 99]);
  await open();
  await checkLevel(14);
  expect(errors).toEqual([]);
});
