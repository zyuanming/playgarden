// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";

const id = "scoreboard-handoff",
  title = "交班记分台",
  save = "playgarden." + id + ".v1";
const root = (p: Page) => p.locator(".scoreboard-handoff");
const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const event = (p: Page, label: string) =>
  root(p).locator('[data-event="' + label + '"]');
const meter = (p: Page) => root(p).locator(".sh-meters");
const hit = (mobile: boolean, b: Locator) =>
  mobile ? b.tap() : b.press("Enter");
const wins: [number, number, number, number, number][] = [
  [1, 4, 123, 200, 2],
  [4, 4, 100, 225, 2],
  [4, 3, 127, 200, 1],
  [3, 3, 100, 229, 1],
  [3, 4, 131, 200, 2],
  [2, 4, 100, 233, 2],
  [4, 3, 135, 200, 1],
  [3, 3, 100, 237, 1],
  [3, 4, 119, 200, 2],
  [2, 4, 100, 221, 2],
  [3, 4, 114, 200, 1],
  [2, 4, 100, 215, 1],
  [2, 6, 149, 200, 3],
  [1, 6, 100, 250, 3],
  [2, 6, 151, 200, 2],
  [1, 6, 100, 252, 2],
  [3, 3, 145, 200, 1],
  [2, 3, 100, 246, 1],
  [2, 3, 147, 200, 2],
  [1, 3, 100, 248, 2],
  [3, 3, 149, 200, 1],
  [2, 3, 100, 250, 1],
  [2, 3, 151, 200, 2],
  [1, 3, 100, 252, 2],
  [2, 4, 145, 200, 3],
  [2, 4, 100, 246, 4],
  [2, 4, 147, 200, 2],
  [3, 4, 100, 248, 3],
  [3, 4, 149, 200, 4],
  [3, 4, 100, 250, 2],
  [4, 4, 151, 200, 3],
  [4, 4, 100, 252, 4],
  [2, 3, 119, 200, 2],
  [1, 3, 100, 221, 2],
  [1, 4, 147, 230, 2],
  [4, 4, 131, 248, 2],
  [2, 3, 127, 200, 2],
  [1, 3, 100, 229, 2],
  [1, 4, 151, 234, 2],
  [4, 4, 135, 252, 2],
  [2, 3, 145, 200, 2],
  [1, 4, 100, 246, 2],
  [3, 3, 147, 200, 2],
  [2, 4, 100, 248, 2],
  [1, 3, 149, 200, 2],
  [3, 4, 100, 250, 2],
  [2, 3, 151, 200, 2],
  [1, 4, 100, 252, 2],
  [3, 4, 123, 200, 2],
  [2, 4, 100, 225, 2],
  [4, 4, 127, 200, 3],
  [3, 4, 100, 229, 3],
  [3, 4, 131, 200, 2],
  [2, 4, 100, 233, 2],
  [4, 4, 135, 200, 3],
  [3, 4, 100, 237, 3],
  [2, 5, 145, 200, 2],
  [1, 5, 100, 246, 2],
  [4, 5, 147, 200, 2],
  [3, 5, 100, 248, 2],
  [4, 6, 149, 232, 3],
  [3, 6, 133, 250, 3],
  [2, 6, 151, 234, 3],
  [1, 6, 135, 252, 3],
  [1, 8, 123, 228, 2],
  [1, 8, 129, 225, 3],
  [1, 8, 111, 230, 2],
  [1, 8, 131, 229, 2],
  [1, 8, 131, 232, 2],
  [1, 8, 133, 233, 3],
  [1, 8, 115, 234, 2],
  [1, 8, 135, 237, 2],
  [4, 8, 145, 248, 4],
  [4, 8, 149, 225, 5],
  [4, 8, 147, 230, 5],
  [1, 8, 151, 248, 4],
  [1, 8, 131, 252, 5],
  [1, 8, 133, 250, 5],
  [2, 8, 151, 254, 4],
  [2, 8, 155, 237, 5],
  [1, 11, 145, 244, 5],
  [5, 11, 145, 246, 5],
  [4, 11, 147, 246, 5],
  [3, 11, 147, 248, 5],
  [2, 12, 149, 248, 5],
  [1, 12, 149, 250, 5],
  [5, 12, 151, 250, 5],
  [4, 12, 151, 252, 5],
];
const finale = [
  [1, 12, "事件 L", 151, 252, 6, 214],
  [2, 12, "X 最终分数", 100, 252, 3, 214],
  [3, 11, "Y 最终分数", 151, 233, 4, 214],
  [4, 12, null, 151, 252, 5, 214],
  [5, 12, "读到的快照", 151, 252, 5, 200],
] as const;
async function run(p: Page, m: boolean, n: number) {
  for (let i = 0; i < n; i++) await hit(m, btn(p, "处理下一条"));
}
async function select(p: Page, m: boolean, plan: number) {
  if (plan !== 1) await hit(m, btn(p, "方案 " + plan));
  await expect(root(p)).toHaveAttribute("data-choice", String(plan));
}
async function go(p: Page, level: number) {
  await p.goto("/?game=" + id + "&level=" + level);
  await expect(root(p)).toHaveAttribute("data-level", String(level));
}
for (let start = 0; start < wins.length; start += 8)
  test(
    "Pass new boards " + (start + 13) + "–" + (start + 20),
    async ({ page, isMobile }) => {
      const errors = captureErrors(page);
      await openGame(page, title);
      for (let i = start; i < start + 8; i++) {
        const [plan, count, x, y, applied] = wins[i];
        await chooseLevel(page, i + 12);
        await select(page, isMobile, plan);
        await run(page, isMobile, count);
        await expect(root(page)).toHaveAttribute("data-won", "true");
        expect(await meter(page).getAttribute("data-x")).toBe(String(x));
        expect(await meter(page).getAttribute("data-y")).toBe(String(y));
        expect(await meter(page).getAttribute("data-applied")).toBe(
          String(applied),
        );
      }
      await expect
        .poll(() =>
          page.evaluate(
            (k) =>
              JSON.parse(localStorage.getItem(k) ?? "{}").completed?.[
                "scoreboard-handoff"
              ] ?? [],
            STORAGE_KEY,
          ),
        )
        .toEqual(Array.from({ length: 8 }, (_, i) => start + 12 + i));
      expect(errors).toEqual([]);
    },
  );
test("Old Level 12 draft resumes and continues to newly added Level 13", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.evaluate((key) => {
    localStorage.setItem(key + ".selected", "11");
    localStorage.setItem(
      key + ".round.11",
      JSON.stringify({ choice: 0, through: 4 }),
    );
  }, save);
  await openGame(page, title);
  await expect(root(page)).toHaveAttribute("data-level", "12");
  await expect(root(page)).toHaveAttribute("data-through", "4");
  await expect(event(page, "read")).toHaveAttribute("data-read", "110");
  await run(page, isMobile, 5);
  await expect(root(page)).toHaveAttribute("data-won", "true");
  await hit(isMobile, btn(page, "下一关"));
  await expect(root(page)).toHaveAttribute("data-level", "13");
  await expect(
    page.getByLabel("选择关卡", { exact: true }).locator("option"),
  ).toHaveCount(100);
});

test("Level 61 distinguishes a returned receipt from the current score", async ({
  page,
  isMobile,
}) => {
  await go(page, 61);
  await select(page, isMobile, 3);
  await run(page, isMobile, 4);
  await expect(event(page, "旧重试")).toHaveAttribute("data-reply", "107");
  await expect(event(page, "旧重试")).toContainText("原回执 107，当前 123");
  await expect(event(page, "旧新号")).toHaveAttribute("data-outcome", "stale");
  await expect(root(page)).toHaveAttribute("data-won", "true");
});

test("Level 100 has four single-goal failures; rewind preserves what was read", async ({
  page,
  isMobile,
}, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 844 });
  await go(page, 100);
  const r = root(page);
  await expect(r.locator(".sh-options button")).toHaveCount(5);
  // Try all four to see why final totals alone are insufficient.
  for (const [plan, count, fail, x, y, applied, snapshot] of finale.filter(
    (k) => k[2] !== null,
  )) {
    if (plan !== 1) await hit(isMobile, btn(page, "方案 " + plan));
    await run(page, isMobile, count);
    const failed = r.locator('.sh-goals [data-result="fail"]');
    await expect(failed).toHaveCount(1);
    await expect(failed).toContainText(fail!);
    await expect(event(page, "R")).toHaveAttribute(
      "data-read",
      String(snapshot),
    );
    await expect(meter(page)).toHaveAttribute("data-x", String(x));
    await expect(meter(page)).toHaveAttribute("data-y", String(y));
    await expect(meter(page)).toHaveAttribute("data-applied", String(applied));
    await expect(r).toHaveAttribute("data-won", "false");
  }
  await hit(isMobile, btn(page, "方案 4"));
  await expect(r.locator(".sh-timeline>li")).toHaveCount(12);
  await run(page, isMobile, 4);
  await expect(event(page, "R")).toHaveAttribute("data-read", "214");
  await hit(isMobile, btn(page, "撤销"));
  await expect(r).toHaveAttribute("data-through", "3");
  await expect(event(page, "R")).not.toHaveAttribute("data-read", "214");
  await run(page, isMobile, 9);
  await expect(r).toHaveAttribute("data-won", "true");
  await expect(event(page, "R")).toHaveAttribute("data-read", "214");
  await expect(event(page, "L")).toHaveAttribute("data-outcome", "stale");
  await expect(meter(page)).toHaveAttribute("data-x", "151");
  await expect(meter(page)).toHaveAttribute("data-y", "252");
  if (isMobile) {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await r
      .locator(".sh-panel")
      .screenshot({
        path: info.outputPath("finale-360.png"),
        animations: "disabled",
      });
  }
});
