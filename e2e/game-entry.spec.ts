// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";

const clock = "fixed-step-bench";
const clockSave = "playgarden.fixed-step-bench.v1";
const view = (page: Page) => page.locator(".game-main");
const hit = (mobile: boolean, button: Locator) =>
  mobile ? button.tap() : button.press("Enter");
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

async function seeBoard(page: Page, id: string, level: number) {
  await expect(view(page)).toHaveAttribute("data-game", id);
  await expect(view(page)).toHaveAttribute("data-level", String(level - 1));
  await expect(page.getByLabel("选择关卡", { exact: true })).toHaveValue(
    String(level - 1),
  );
  await expect(page.locator(".game-surface .loading")).toHaveCount(0);
}

test("Fresh shared boards open immediately; refresh and exit preserve the expected route", async ({
  page,
  isMobile,
}, info) => {
  const errors = captureErrors(page);
  if (isMobile) await page.setViewportSize({ width: 360, height: 844 });
  await page.goto("/?game=" + clock + "&level=4&from=example");
  await seeBoard(page, clock, 4);
  await expect(
    page.getByRole("heading", { name: "相机看见哪一刻" }),
  ).toBeVisible();
  if (isMobile) {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: info.outputPath("direct-360.png"),
      animations: "disabled",
    });
  }
  await page.reload();
  await seeBoard(page, clock, 4);
  await hit(isMobile, button(page, "返回游戏大厅"));
  await expect(page.getByRole("textbox", { name: "搜索游戏" })).toBeVisible();
  expect(new URL(page.url()).search).toBe("?from=example");
  await page.reload();
  await expect(view(page)).toHaveCount(0);

  await page.goto("/?game=bloom-catalog&level=59");
  await seeBoard(page, "bloom-catalog", 59);
  await expect(page.locator(".bloom-catalog")).toHaveAttribute(
    "data-level",
    "59",
  );
  expect(errors).toEqual([]);
});

test("Opening and replaying a completed shared board does not clobber the saved unfinished board", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.evaluate(
    ({ clockSave, clock, progress }) => {
      localStorage.setItem(clockSave + ".selected", "10");
      localStorage.setItem(
        clockSave + ".round.3",
        JSON.stringify([[6, 13, 8, 23]]),
      );
      localStorage.setItem(
        clockSave + ".round.10",
        JSON.stringify([[3, 20, 6, 10, 17, 24]]),
      );
      localStorage.setItem(
        progress,
        JSON.stringify({
          version: 2,
          completed: { [clock]: [3] },
          favorites: [],
          muted: true,
          lastPlayed: clock,
        }),
      );
    },
    { clockSave, clock, progress: STORAGE_KEY },
  );
  await page.goto("/?game=" + clock + "&level=4");
  await seeBoard(page, clock, 4);
  await expect(
    page.getByRole("option", { name: "第 4 关 · 已完成" }),
  ).toBeAttached();
  const bench = page.locator(".fixed-step-bench");
  await expect(bench).toHaveAttribute("data-arrangement", "6,13,8,23");
  for (let i = 0; i < 4; i++) await hit(isMobile, button(page, "跑一帧"));
  await expect(bench).toHaveAttribute("data-won", "true");
  expect(
    await page.evaluate(
      (key) => localStorage.getItem(key + ".selected"),
      clockSave,
    ),
  ).toBe("10");
  await hit(isMobile, button(page, "下一关"));
  await seeBoard(page, clock, 5);
  expect(
    await page.evaluate(
      (key) => localStorage.getItem(key + ".selected"),
      clockSave,
    ),
  ).toBe("10");
  await hit(isMobile, button(page, "返回游戏大厅"));
  await page.getByRole("textbox", { name: "搜索游戏" }).fill("双钟调试台");
  await hit(isMobile, button(page, "开始玩双钟调试台"));
  await seeBoard(page, clock, 11);
  await expect(page.locator(".fixed-step-bench")).toHaveAttribute(
    "data-arrangement",
    "3,20,6,10,17,24",
  );
});

test("Malformed links fall back; dual-mode practice and endless modes remain accessible", async ({
  page,
}) => {
  for (const query of [
    "?game=not-in-catalog&level=1",
    "?game=" + clock + "&game=bloom-catalog&level=4",
    "?level=4",
  ]) {
    await page.goto("/" + query);
    await expect(page.getByRole("textbox", { name: "搜索游戏" })).toBeVisible();
    await expect(view(page)).toHaveCount(0);
  }
  for (const query of [
    "",
    "&level=0",
    "&level=13",
    "&level=1.0",
    "&level=4&level=6",
    "&level=99999999999999999999",
  ]) {
    await page.goto("/?game=" + clock + query);
    await seeBoard(page, clock, 1);
  }
  await page.goto("/?game=gomoku");
  await expect(view(page)).toHaveAttribute("data-game", "gomoku");
  await expect(page.getByLabel("选择关卡", { exact: true })).toHaveCount(0);
  await page.goto("/?game=gomoku&level=24");
  await seeBoard(page, "gomoku", 24);
  await page.goto("/?game=gomoku");
  await expect(page.getByLabel("选择关卡", { exact: true })).toHaveCount(0);
  await page.goto("/?game=merge&level=1");
  await expect(view(page)).toHaveAttribute("data-game", "merge");
  await expect(page.getByLabel("选择关卡", { exact: true })).toHaveCount(0);
});
