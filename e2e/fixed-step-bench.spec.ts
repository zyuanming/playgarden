// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";

const title = "双钟调试台";
const root = (page: Page) => page.locator(".fixed-step-bench");
const control = (page: Page, name: string) =>
  root(page).getByRole("button", { name, exact: true });
const slot = (page: Page, i: number) =>
  root(page).locator('[data-slot="' + (i + 1) + '"]');
const hit = (mobile: boolean, button: Locator) =>
  mobile ? button.tap() : button.press("Enter");
const shell = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const accepted = [
  [[6, 13, 8, 23]],
  [
    [5, 7, 14],
    [7, 5, 14],
  ],
  [
    [4, 16, 9, 21],
    [9, 16, 4, 21],
  ],
  [
    [6, 13, 8, 23],
    [13, 6, 8, 23],
  ],
  [
    [25, 4, 8, 13],
    [25, 4, 13, 8],
  ],
  [
    [11, 17, 3, 29],
    [17, 11, 3, 29],
  ],
  [
    [14, 6, 20, 0, 30],
    [20, 6, 14, 0, 30],
  ],
  [
    [5, 5, 12, 18, 30],
    [5, 5, 12, 30, 18],
  ],
  [
    [21, 6, 13, 10, 30],
    [21, 6, 13, 30, 10],
  ],
  [
    [0, 23, 12, 27, 8],
    [0, 27, 8, 23, 12],
    [8, 27, 0, 23, 12],
  ],
  [
    [3, 20, 6, 10, 17, 24],
    [3, 20, 6, 17, 10, 24],
    [6, 20, 3, 10, 17, 24],
    [6, 20, 3, 17, 10, 24],
    [20, 3, 6, 10, 17, 24],
    [20, 3, 6, 17, 10, 24],
    [20, 6, 3, 10, 17, 24],
    [20, 6, 3, 17, 10, 24],
  ],
  [[6, 18, 0, 30, 25, 11]],
];
const rejected = [
  [11, 18, 0, 25, 30, 6],
  [0, 25, 6, 30, 11, 18],
  [6, 18, 0, 30, 11, 25],
  [0, 11, 6, 18, 25, 30],
];
const saves = (page: Page) =>
  page.evaluate(
    (key) =>
      JSON.parse(localStorage.getItem(key) ?? "{}").completed?.[
        "fixed-step-bench"
      ] ?? [],
    STORAGE_KEY,
  );

async function arrange(page: Page, m: boolean, target: number[]) {
  const r = root(page);
  const actual = ((await r.getAttribute("data-arrangement")) ?? "")
    .split(",")
    .map(Number);
  for (let i = 0; i < target.length; i++) {
    if (actual[i] === target[i]) continue;
    const j = actual.indexOf(target[i], i + 1);
    expect(j).toBeGreaterThan(i);
    await hit(m, slot(page, i));
    await hit(m, slot(page, j));
    [actual[i], actual[j]] = [actual[j], actual[i]];
  }
  await expect(r).toHaveAttribute("data-arrangement", target.join(","));
}
async function runSlots(page: Page, isMobile: boolean, n: number) {
  for (let i = 0; i < n; i++) await hit(isMobile, control(page, "跑一帧"));
}

for (const range of [
  [0, 4],
  [4, 8],
  [8, 10],
  [10, 11],
  [11, 12],
]) {
  test(
    "Passing orders on boards " + (range[0] + 1) + " to " + range[1],
    async ({ page, isMobile }) => {
      const errors = captureErrors(page);
      await openGame(page, title);
      for (let i = range[0]; i < range[1]; i++) {
        await chooseLevel(page, i);
        for (const [j, order] of accepted[i].entries()) {
          if (j) await hit(isMobile, shell(page, "重来"));
          await arrange(page, isMobile, order);
          await runSlots(page, isMobile, order.length);
          await expect(root(page)).toHaveAttribute("data-won", "true");
          await expect(root(page).locator('[data-result="fail"]')).toHaveCount(
            0,
          );
          await expect.poll(() => saves(page)).toContain(i);
        }
      }
      expect(errors).toEqual([]);
    },
  );
}

test("The two clocks disagree after 27 ms; old time still counts on a zero card", async ({
  page,
  isMobile,
}, info) => {
  await openGame(page, title);
  await chooseLevel(page, 3);
  await arrange(page, isMobile, [6, 13, 8, 23]);
  await runSlots(page, isMobile, 3);
  const metrics = root(page).locator(".fs-tracks");
  await expect(metrics).toHaveAttribute("data-physics", "20");
  await expect(metrics).toHaveAttribute("data-display", "17");
  await expect(root(page).locator(".fs-current")).toHaveAttribute(
    "data-elapsed",
    "27",
  );
  if (isMobile) {
    await page.setViewportSize({ width: 360, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await root(page)
      .locator(".fs-panel")
      .screenshot({
        path: info.outputPath("two-clocks-360.png"),
        animations: "disabled",
      });
  }
  await runSlots(page, isMobile, 1);
  await hit(isMobile, shell(page, "下一关"));
  await expect(root(page)).toHaveAttribute("data-level", "5");
  await chooseLevel(page, 6);
  await arrange(page, isMobile, [14, 6, 20, 0, 30]);
  await runSlots(page, isMobile, 4);
  await expect(root(page).locator(".fs-current")).toHaveAttribute(
    "data-steps",
    "2",
  );
  await expect(metrics).toHaveAttribute("data-display", "30");
});

test("All four finale failures are isolated; overflow is retained through final 11 ms", async ({
  page,
  isMobile,
}, info) => {
  await openGame(page, title);
  await chooseLevel(page, 11);
  for (const [i, order] of rejected.entries()) {
    if (i) await hit(isMobile, control(page, "重置回放"));
    await arrange(page, isMobile, order);
    await runSlots(page, isMobile, 6);
    const failures = root(page).locator('[data-result="fail"]');
    await expect(failures).toHaveCount(1);
    await expect(failures).toHaveAttribute("data-goal", String(i + 1));
    await expect(root(page)).toHaveAttribute("data-won", "false");
  }
  await hit(isMobile, control(page, "重置回放"));
  await arrange(page, isMobile, [6, 18, 0, 30, 25, 11]);
  await runSlots(page, isMobile, 5);
  const r = root(page);
  await expect(r.locator(".fs-current")).toHaveAttribute("data-carry", "19");
  await expect(r.locator(".fs-tracks")).toHaveAttribute(
    "data-display",
    "backlog",
  );
  if (isMobile) {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await r
      .locator(".fs-panel")
      .screenshot({
        path: info.outputPath("overload-390.png"),
        animations: "disabled",
      });
  }
  await runSlots(page, isMobile, 1);
  await expect(r.locator(".fs-current")).toHaveAttribute("data-steps", "3");
  await expect(r).toHaveAttribute("data-won", "true");
  await hit(isMobile, control(page, "看第 5 帧"));
  await expect(r.locator(".fs-tracks")).toHaveAttribute(
    "data-display",
    "backlog",
  );
});

test("Pause playback, reset, undo, and restore a partial arrangement through the lobby", async ({
  page,
  isMobile,
}) => {
  await openGame(page, title);
  const r = root(page);
  await expect(slot(page, 0)).toBeDisabled();
  await expect(slot(page, 3)).toBeDisabled();
  await chooseLevel(page, 10);
  const original = await r.getAttribute("data-arrangement");
  await hit(isMobile, slot(page, 0));
  if (!isMobile) {
    await page.keyboard.press("Tab");
    await expect(slot(page, 1)).toBeFocused();
    await page.keyboard.press("Enter");
  } else await hit(true, slot(page, 1));
  await expect(r).not.toHaveAttribute("data-arrangement", original!);
  await hit(isMobile, shell(page, "撤销"));
  await expect(r).toHaveAttribute("data-arrangement", original!);
  const target = [3, 20, 6, 10, 17, 24];
  await arrange(page, isMobile, target);
  await hit(isMobile, control(page, "自动播放"));
  await expect(control(page, "暂停播放")).toBeEnabled();
  await expect(r.locator(".fs-current")).toHaveAttribute("data-elapsed", "3");
  await hit(isMobile, control(page, "暂停播放"));
  await expect(control(page, "继续播放")).toBeEnabled();
  await hit(isMobile, control(page, "重置回放"));
  await expect(r).toHaveAttribute("data-arrangement", target.join(","));
  await runSlots(page, isMobile, 1);
  await page.reload();
  await page.getByRole("textbox", { name: "搜索游戏" }).fill(title);
  await shell(page, "开始玩" + title).click();
  await expect(r).toHaveAttribute("data-level", "11");
  await expect(r).toHaveAttribute("data-arrangement", target.join(","));
  await runSlots(page, isMobile, 6);
  await expect(r).toHaveAttribute("data-won", "true");
});
