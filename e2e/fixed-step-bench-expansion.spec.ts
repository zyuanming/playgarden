// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";

const title = "双钟调试台";
const root = (p: Page) => p.locator(".fixed-step-bench");
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const slot = (p: Page, i: number) =>
  root(p).locator('[data-slot="' + (i + 1) + '"]');
const hit = (mobile: boolean, b: Locator) =>
  mobile ? b.tap() : b.press("Enter");
const save = "playgarden.fixed-step-bench.v1";
const wins: number[][] = [
  [7, 10, 21, 11, 23],
  [18, 3, 21, 14, 23],
  [19, 20, 3, 23, 11],
  [16, 2, 17, 10, 23],
  [8, 15, 13, 17, 23],
  [26, 18, 12, 4, 21],
  [24, 15, 14, 4, 23],
  [15, 26, 5, 7, 24],
  [5, 13, 15, 24, 26],
  [26, 4, 8, 12, 9],
  [7, 23, 18, 21, 22],
  [5, 22, 3, 8, 10],
  [16, 17, 14, 2, 11],
  [18, 25, 5, 15, 24],
  [2, 14, 3, 8, 18],
  [6, 14, 5, 11, 22],
  [12, 24, 5, 10, 20],
  [14, 20, 10, 24, 26],
  [5, 23, 14, 25, 17],
  [6, 7, 9, 14, 23],
  [8, 17, 13, 25, 4],
  [9, 22, 16, 14, 5],
  [20, 3, 7, 2, 6],
  [19, 17, 18, 12, 9],
  [18, 14, 8, 5, 20],
  [12, 8, 22, 26, 15],
  [8, 15, 18, 14, 17],
  [25, 14, 4, 10, 13],
  [9, 6, 5, 2, 16],
  [2, 20, 12, 7, 10],
  [10, 5, 14, 25, 15],
  [8, 17, 6, 26, 2],
  [10, 24, 6, 2, 7],
  [12, 8, 4, 14, 25],
  [32, 34, 2, 14, 28],
  [16, 6, 7, 12, 23],
  [20, 15, 8, 19, 35],
  [11, 13, 5, 17, 30],
  [21, 22, 3, 4, 32],
  [15, 7, 2, 16, 29],
  [24, 7, 5, 9, 16],
  [24, 32, 2, 4, 20],
  [31, 12, 2, 8, 35],
  [10, 21, 5, 35, 32],
  [8, 31, 0, 22, 5, 27],
  [5, 17, 0, 12, 29, 30],
  [35, 29, 0, 34, 4, 6],
  [18, 26, 0, 28, 9, 21],
  [9, 13, 0, 18, 21, 24],
  [16, 36, 0, 31, 23, 6],
  [5, 23, 0, 20, 4, 18],
  [20, 36, 0, 29, 35, 22],
  [30, 35, 0, 6, 21, 28],
  [26, 32, 0, 16, 6, 35],
  [12, 26, 0, 10, 6, 34],
  [20, 30, 14, 17, 35, 19],
  [23, 27, 3, 11, 34, 4],
  [7, 18, 22, 13, 36, 9],
  [19, 31, 15, 12, 36, 3],
  [9, 34, 21, 10, 19, 13],
  [22, 28, 8, 6, 17, 9],
  [16, 35, 17, 5, 26, 11],
  [19, 30, 20, 32, 23, 8],
  [9, 33, 11, 30, 36, 23],
  [17, 26, 8, 11, 27, 15],
  [7, 23, 4, 27, 18, 2],
  [13, 3, 31, 16, 26, 3],
  [20, 36, 36, 10, 19, 4],
  [9, 20, 24, 7, 28, 9],
  [3, 9, 33, 11, 34, 9],
  [25, 14, 14, 31, 17, 10],
  [15, 22, 34, 7, 33, 7],
  [33, 20, 27, 18, 31, 20],
  [28, 13, 16, 13, 36, 11],
  [30, 9, 22, 6, 36, 9],
  [16, 6, 34, 21, 34, 22],
  [32, 21, 33, 4, 36, 21],
  [30, 27, 4, 23, 18, 11],
  [20, 17, 7, 19, 15, 13],
  [34, 9, 3, 36, 10, 6],
  [17, 8, 2, 28, 7, 4],
  [34, 20, 4, 31, 11, 10],
  [20, 10, 6, 26, 13, 3],
  [35, 19, 2, 30, 22, 3],
  [34, 16, 4, 20, 29, 3],
  [30, 26, 6, 33, 9, 2],
  [30, 10, 9, 26, 8, 5],
  [26, 14, 3, 7, 34, 2],
];
const rejects = [
  { order: [26, 3, 14, 7, 34, 2], actual: 19 },
  { order: [14, 7, 26, 3, 34, 2], actual: null },
  { order: [26, 14, 3, 7, 2, 34], actual: 2 },
  { order: [26, 14, 3, 2, 34, 7], actual: 16 },
];

async function arrange(p: Page, m: boolean, target: number[]) {
  const a = (await root(p).getAttribute("data-arrangement"))!
    .split(",")
    .map(Number);
  for (let i = 0; i < a.length; i++) {
    if (a[i] === target[i]) continue;
    const j = a.findIndex(
      (v, k) => k > i && v === target[i] && a[k] !== target[k],
    );
    expect(j).toBeGreaterThan(i);
    await hit(m, slot(p, i));
    await hit(m, slot(p, j));
    [a[i], a[j]] = [a[j], a[i]];
  }
  await expect(root(p)).toHaveAttribute("data-arrangement", target.join(","));
}
async function advance(p: Page, m: boolean, n: number) {
  for (let i = 0; i < n; i++) await hit(m, button(p, "跑一帧"));
}

for (let start = 0; start < wins.length; start += 11)
  test(
    "Pass new boards " + (start + 13) + " to " + (start + 23),
    async ({ page, isMobile }) => {
      const errors = captureErrors(page);
      await openGame(page, title);
      for (let i = start; i < start + 11; i++) {
        await chooseLevel(page, 12 + i);
        await arrange(page, isMobile, wins[i]);
        await advance(page, isMobile, wins[i].length);
        await expect(root(page)).toHaveAttribute("data-won", "true");
      }
      const progress = await page.evaluate(
        (key) =>
          JSON.parse(localStorage.getItem(key) ?? "{}").completed?.[
            "fixed-step-bench"
          ] ?? [],
        STORAGE_KEY,
      );
      expect(progress).toEqual(
        Array.from({ length: 11 }, (_, i) => 12 + start + i),
      );
      expect(errors).toEqual([]);
    },
  );

test("An old partial board 12 resumes, then opens the first added board", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.evaluate((key) => {
    localStorage.setItem(key + ".selected", "11");
    localStorage.setItem(
      key + ".round.11",
      JSON.stringify([[6, 18, 0, 30, 25, 11]]),
    );
  }, save);
  await openGame(page, title);
  await expect(root(page)).toHaveAttribute("data-level", "12");
  await expect(root(page)).toHaveAttribute(
    "data-arrangement",
    "6,18,0,30,25,11",
  );
  await advance(page, isMobile, 6);
  await expect(root(page)).toHaveAttribute("data-won", "true");
  await hit(isMobile, button(page, "下一关"));
  await expect(root(page)).toHaveAttribute("data-level", "13");
  await expect(
    page.getByLabel("选择关卡", { exact: true }).locator("option"),
  ).toHaveCount(100);
});

test("Zero time restores interpolation at level 57", async ({
  page,
  isMobile,
}, info) => {
  await page.goto("/?game=fixed-step-bench&level=57");
  const r = root(page),
    cur = r.locator(".fs-current"),
    read = r.locator(".fs-tracks");
  await expect(r).toHaveAttribute("data-level", "57");
  await arrange(page, isMobile, wins[44]);
  await advance(page, isMobile, 2);
  await expect(cur).toHaveAttribute("data-elapsed", "39");
  await expect(cur).toHaveAttribute("data-carry", "19");
  await expect(read).toHaveAttribute("data-display", "backlog");
  await advance(page, isMobile, 1);
  await expect(cur).toHaveAttribute("data-elapsed", "39");
  await expect(cur).toHaveAttribute("data-carry", "9");
  await expect(cur).toHaveAttribute("data-steps", "1");
  await expect(read).toHaveAttribute("data-physics", "30");
  await expect(read).toHaveAttribute("data-display", "29");
  if (isMobile) {
    await page.setViewportSize({ width: 360, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await r
      .locator(".fs-panel")
      .screenshot({
        path: info.outputPath("carry-360.png"),
        animations: "disabled",
      });
  }
  await advance(page, isMobile, 3);
  await expect(r).toHaveAttribute("data-won", "true");
});

test("Four independent finale failures, then two pauses and a three-step recovery", async ({
  page,
  isMobile,
}, info) => {
  await page.goto("/?game=fixed-step-bench&level=100");
  const r = root(page),
    cur = r.locator(".fs-current"),
    read = r.locator(".fs-tracks");
  await expect(r).toHaveAttribute("data-level", "100");
  for (const [i, { order, actual }] of rejects.entries()) {
    if (i) await hit(isMobile, button(page, "重置回放"));
    await arrange(page, isMobile, order);
    await advance(page, isMobile, 6);
    const fail = r.locator('[data-result="fail"]');
    await expect(fail).toHaveCount(1);
    await expect(fail).toHaveAttribute("data-goal", String(i + 1));
    await expect(fail).toContainText("实测 " + (actual ?? "积压，无插值"));
    await expect(r).toHaveAttribute("data-won", "false");
  }
  await hit(isMobile, button(page, "重置回放"));
  await arrange(page, isMobile, wins.at(-1)!);
  await advance(page, isMobile, 2);
  await expect(cur).toHaveAttribute("data-carry", "20");
  await expect(read).toHaveAttribute("data-display", "backlog");
  await advance(page, isMobile, 3);
  await expect(cur).toHaveAttribute("data-carry", "34");
  await expect(read).toHaveAttribute("data-display", "backlog");
  if (isMobile) {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await r
      .locator(".fs-panel")
      .screenshot({
        path: info.outputPath("finale-390.png"),
        animations: "disabled",
      });
  }
  await advance(page, isMobile, 1);
  await expect(cur).toHaveAttribute("data-carry", "6");
  await expect(cur).toHaveAttribute("data-steps", "3");
  await expect(read).toHaveAttribute("data-display", "76");
  await expect(r).toHaveAttribute("data-won", "true");
});
