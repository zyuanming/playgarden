// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";

const id = "fft-butterfly-workbench", title = "蝶形调试台";
const key = "playgarden." + id + ".v1";
const root = (p: Page) => p.locator(".butterfly-workbench");
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const hit = (mobile: boolean, el: Locator) => mobile ? el.tap() : el.press("Enter");
const card = (p: Page, k: number) => root(p).locator('[data-card-option="' + k + '"]');
const run = (p: Page) => root(p).locator(".bw-run");
const verdict = (p: Page) => root(p).locator("[data-check]").evaluateAll(nodes =>
  nodes.map(n => n.getAttribute("data-state") === "pass" ? "✓" : "×").join(""));
const result = (p: Page, s: string) => expect(root(p)).toHaveAttribute("data-result", s);
const atLevel = (p: Page, k: number) => expect(root(p)).toHaveAttribute("data-level", String(k));
const direct = (p: Page, k: number) => p.goto("/?game=" + id + "&level=" + k);
const retained = (p: Page) => p.evaluate(k =>
  (JSON.parse(localStorage.getItem(k) ?? "{}").completed?.["fft-butterfly-workbench"] ?? []) as number[], STORAGE_KEY);
const solve = async (p: Page, mobile: boolean, k: number) => {
  await hit(mobile, card(p, k));
  await hit(mobile, run(p));
  if (await root(p).getAttribute("data-result") === "pending") await hit(mobile, run(p));
};

// Reviewed answer cards and goal counts from the independent frequency fixtures.
const accepted = [
  [13,2,2], [14,1,2], [15,3,2], [16,2,2], [17,1,2], [18,3,2], [19,2,2], [20,1,2],
  [21,2,1], [22,1,1], [23,3,1], [24,2,1], [25,1,1], [26,3,1], [27,2,1], [28,1,1],
  [29,1,1], [30,3,1], [31,2,1], [32,1,1], [33,3,1], [34,2,2], [35,1,2], [36,3,2],
  [37,3,2], [38,2,2], [39,1,2], [40,3,2], [41,2,2], [42,1,2], [43,3,2], [44,2,2],
  [45,2,2], [46,1,2], [47,3,2], [48,2,2], [49,1,2], [50,3,2], [51,2,2], [52,1,2],
  [53,1,2], [54,2,2], [55,2,2], [56,3,2], [57,3,2], [58,1,2], [59,1,2], [60,2,2],
  [61,3,2], [62,2,2], [63,4,2], [64,3,2], [65,3,2], [66,1,2], [67,1,2], [68,3,2],
  [69,4,2], [70,3,2], [71,2,2], [72,1,2], [73,4,2], [74,3,2], [75,2,2], [76,1,2],
  [77,2,3], [78,1,3], [79,4,3], [80,3,3], [81,2,3], [82,1,3], [83,4,3], [84,3,3],
  [85,3,3], [86,2,3], [87,1,3], [88,4,3], [89,3,3], [90,2,3], [91,1,3], [92,4,3],
  [93,2,3], [94,1,3], [95,4,3], [96,3,3], [97,2,3], [98,1,3], [99,4,3], [100,3,3],
];

for (let start = 0; start < accepted.length; start += 22) {
  const range = accepted.slice(start, start + 22);
  test("keyboard or touch completes Levels " + range[0][0] + "–" + range.at(-1)![0], async ({ page, isMobile }) => {
    const errors = captureErrors(page);
    await direct(page, range[0][0]);
    await atLevel(page, range[0][0]);
    for (const [i, [level, answer, checkCount]] of range.entries()) {
      if (i) {
        await chooseLevel(page, level - 1);
        await atLevel(page, level);
      }
      await solve(page, isMobile, answer);
      await result(page, "pass");
      expect(await verdict(page)).toBe("✓".repeat(checkCount));
    }
    await expect.poll(() => retained(page)).toEqual(expect.arrayContaining(range.map(([level]) => level - 1)));
    expect(errors).toEqual([]);
  });
}

test("restore old Level 12 wiring draft, complete it and enter Level 13", async ({ page, isMobile }) => {
  const errors = captureErrors(page);
  await page.goto("/");
  // Exact stored shape written by the shipped 12-level build after browsing pair 2.
  await page.evaluate(save => {
    localStorage.setItem(save + ".selected", "11");
    localStorage.setItem(save + ".round.11", JSON.stringify({ card: 2, stage: 1, pair: 2 }));
  }, key);
  await openGame(page, title);
  await atLevel(page, 12);
  await expect(root(page)).toHaveAttribute("data-card", "3");
  await expect(root(page)).toHaveAttribute("data-stage", "1");
  await expect(root(page).locator(".bw-pager")).toContainText("第 2 对");
  await hit(isMobile, run(page));
  await result(page, "pass");
  expect(await verdict(page)).toBe("✓✓✓");
  await expect.poll(() => retained(page)).toContain(11);
  await hit(isMobile, button(page, "下一关"));
  await atLevel(page, 13);
  expect(await page.evaluate(save => localStorage.getItem(save + ".selected"), key)).toBe("12");
  expect(errors).toEqual([]);
});

test("power can find wiring faults but it can miss reverse rotation", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
  const errors = captureErrors(page);
  await direct(page, 35);
  await atLevel(page, 35);
  await solve(page, isMobile, 2);
  await result(page, "fail");
  expect(await verdict(page)).toBe("×✓");
  await expect(root(page).locator(".bw-powers b")).toHaveText(["109", "109", "43.142"]);
  await solve(page, isMobile, 1);
  await result(page, "pass");
  await expect(root(page).locator(".bw-scope b")).toHaveText(["−3 + 10i", "−3 − 10i", "6.414 − 1.414i"]);

  await direct(page, 75);
  await atLevel(page, 75);
  await solve(page, isMobile, 4);
  await result(page, "fail");
  expect(await verdict(page)).toBe("×✓");
  await solve(page, isMobile, 2);
  await result(page, "pass");
  expect(await verdict(page)).toBe("✓✓");
  await expect(root(page).locator(".bw-powers b")).toHaveText(["99.081", "480.919", "186.326"]);

  await direct(page, 81);
  await atLevel(page, 81);
  for (const [i, v] of [[1,"×××"],[3,"×✓✓"],[4,"✓✓×"]] as const) {
    await solve(page, isMobile, i);
    await result(page, "fail");
    expect(await verdict(page)).toBe(v);
  }
  await solve(page, isMobile, 2);
  await result(page, "pass");
  expect(await verdict(page)).toBe("✓✓✓");
  await expect(root(page).locator(".bw-samples > span")).toHaveCount(16);
  await expect(root(page).locator(".bw-scope b")).toHaveText([
    "1.941 − 1.769i", "1.941 + 1.769i", "18.888 + 18.716i", "18.888 − 18.716i",
  ]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (isMobile) await page.screenshot({ path: info.outputPath("fft100-l81-360.png"), fullPage:true, animations:"disabled" });
  expect(errors).toEqual([]);
});

test("finale: two independent frequency misses or a 256-term overspend", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
  const errors = captureErrors(page);
  await direct(page, 100);
  await atLevel(page, 100);
  for (const [i, v, goal, value] of [[1,"✓×✓",2,"4.972 − 2.329i"],[2,"✓✓×",3,"256"],[4,"×✓✓",1,"5 + 9i"]] as const) {
    await solve(page, isMobile, i);
    await result(page, "fail");
    expect(await verdict(page)).toBe(v);
    await expect(root(page).locator('[data-check="' + goal + '"] strong')).toContainText(value);
  }
  await solve(page, isMobile, 3);
  await result(page, "pass");
  expect(await verdict(page)).toBe("✓✓✓");
  await expect(root(page).locator("[data-check] strong")).toHaveText(["✓ 5 − 9i","✓ −0.386 + 21.057i","✓ 32"]);
  await expect.poll(() => retained(page)).toContain(99);
  if (isMobile) await page.screenshot({ path: info.outputPath("fft100-l100-360.png"), fullPage:true, animations:"disabled" });
  await page.reload();
  await atLevel(page, 100);
  await result(page, "pending");
  await expect.poll(() => retained(page)).toContain(99);
  expect(errors).toEqual([]);
});
