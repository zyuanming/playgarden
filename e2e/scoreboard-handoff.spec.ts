// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";

const id = "scoreboard-handoff",
  title = "交班记分台";
const root = (p: Page) => p.locator(".scoreboard-handoff");
const b = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const event = (p: Page, label: string) =>
  root(p).locator('[data-event="' + label + '"]');
const meter = (p: Page) => root(p).locator(".sh-meters");
const hit = (mobile: boolean, l: Locator) =>
  mobile ? l.tap() : l.press("Enter");
const save = "playgarden." + id + ".v1";
type Row = [
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  number | null,
];
const replays: Row[][][] = [
  [
    [
      ["B", "ok", 120, 200, 41, 41, 1, null],
      ["A", "ok", 110, 200, 41, 41, 2, null],
    ],
    [
      ["B", "ok", 120, 200, 42, 41, 1, null],
      ["A", "stale", 120, 200, 42, 41, 1, null],
    ],
  ],
  [
    [
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
    ],
    [
      ["B", "ok", 120, 200, 42, 41, 1, null],
      ["A", "stale", 120, 200, 42, 41, 1, null],
    ],
  ],
  [
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
    ],
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["B", "unregistered", 110, 200, 41, 41, 1, null],
    ],
  ],
  [
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["read", "read", 100, 200, 41, 41, 0, 100],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["register", "registered", 110, 200, 42, 41, 1, null],
      ["write", "ok", 120, 200, 42, 41, 2, null],
    ],
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["register", "registered", 110, 200, 42, 41, 1, null],
      ["read", "read", 110, 200, 42, 41, 1, 110],
      ["write", "ok", 130, 200, 42, 41, 2, null],
    ],
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["register", "registered", 100, 200, 42, 41, 0, null],
      ["A", "stale", 100, 200, 42, 41, 0, null],
      ["read", "read", 100, 200, 42, 41, 0, 100],
      ["write", "ok", 120, 200, 42, 41, 1, null],
    ],
  ],
  [
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["register", "registered", 110, 200, 42, 41, 1, null],
      ["read", "read", 110, 200, 42, 41, 1, 110],
      ["write", "ok", 130, 200, 42, 41, 2, null],
    ],
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["register", "registered", 100, 200, 42, 41, 0, null],
      ["A", "stale", 100, 200, 42, 41, 0, null],
      ["read", "read", 100, 200, 42, 41, 0, 100],
      ["write", "ok", 120, 200, 42, 41, 1, null],
    ],
  ],
  [
    [
      ["N", "ok", 125, 200, 42, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
    ],
    [
      ["N", "ok", 125, 200, 42, 41, 1, null],
      ["B", "outOfOrder", 125, 200, 42, 41, 1, null],
    ],
  ],
  [
    [
      ["O", "ok", 111, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Back", "stale", 120, 200, 42, 41, 2, null],
      ["Prev", "ok", 119, 200, 42, 41, 3, null],
    ],
    [
      ["O", "ok", 111, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Back", "stale", 120, 200, 42, 41, 2, null],
      ["Prev", "outOfOrder", 120, 200, 42, 41, 2, null],
    ],
    [
      ["O", "ok", 111, 200, 41, 41, 1, null],
      ["B", "unregistered", 111, 200, 41, 41, 1, null],
      ["Back", "ok", 112, 200, 41, 41, 2, null],
      ["Prev", "unregistered", 112, 200, 41, 41, 2, null],
    ],
  ],
  [
    [
      ["B", "ok", 120, 200, 42, 41, 1, null],
      ["restart", "restarted", 120, 200, 0, 41, 1, null],
      ["A", "ok", 110, 200, 41, 41, 2, null],
    ],
    [
      ["B", "ok", 120, 200, 42, 41, 1, null],
      ["restart", "restarted", 120, 200, 42, 41, 1, null],
      ["A", "stale", 120, 200, 42, 41, 1, null],
    ],
  ],
  [
    [
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Ar", "stale", 120, 200, 42, 41, 2, null],
    ],
    [
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Ar", "stale", 120, 200, 42, 41, 2, null],
    ],
    [
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Ar", "replay", 120, 200, 42, 41, 2, null],
    ],
  ],
  [
    [
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["restart", "restarted", 110, 200, 0, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Ac", "stale", 120, 200, 42, 41, 2, null],
    ],
    [
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["restart", "restarted", 110, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Ac", "conflict", 120, 200, 42, 41, 2, null],
    ],
    [
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["restart", "restarted", 110, 200, 41, 41, 1, null],
      ["B", "ok", 120, 200, 42, 41, 2, null],
      ["Ac", "stale", 120, 200, 42, 41, 2, null],
    ],
  ],
  [
    [
      ["B", "ok", 120, 200, 42, 41, 1, null],
      ["A", "stale", 120, 200, 42, 41, 1, null],
      ["AY", "ok", 120, 210, 42, 41, 2, null],
    ],
    [
      ["B", "ok", 120, 200, 42, 41, 1, null],
      ["BY", "ok", 120, 220, 42, 42, 2, null],
      ["A", "stale", 120, 220, 42, 42, 2, null],
      ["AY", "stale", 120, 220, 42, 42, 2, null],
    ],
  ],
  [
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["register", "registered", 110, 200, 42, 41, 1, null],
      ["read", "read", 110, 200, 42, 41, 1, 110],
      ["write", "ok", 130, 200, 42, 41, 2, null],
      ["restart", "restarted", 130, 200, 42, 41, 2, null],
      ["N", "ok", 135, 200, 42, 41, 3, null],
      ["Late", "stale", 135, 200, 42, 41, 3, null],
      ["Future", "unregistered", 135, 200, 42, 41, 3, null],
    ],
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["read", "read", 100, 200, 41, 41, 0, 100],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["register", "registered", 110, 200, 42, 41, 1, null],
      ["write", "ok", 120, 200, 42, 41, 2, null],
      ["restart", "restarted", 120, 200, 42, 41, 2, null],
      ["N", "ok", 135, 200, 42, 41, 3, null],
      ["Late", "stale", 135, 200, 42, 41, 3, null],
      ["Future", "unregistered", 135, 200, 42, 41, 3, null],
    ],
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["register", "registered", 110, 200, 42, 41, 1, null],
      ["read", "read", 110, 200, 42, 41, 1, 110],
      ["write", "ok", 130, 200, 42, 41, 2, null],
      ["restart", "restarted", 130, 200, 0, 41, 2, null],
      ["Late", "unregistered", 130, 200, 0, 41, 2, null],
      ["N", "unregistered", 130, 200, 0, 41, 2, null],
      ["Future", "unregistered", 130, 200, 0, 41, 2, null],
    ],
    [
      ["grant", "granted", 100, 200, 41, 41, 0, null],
      ["A", "ok", 110, 200, 41, 41, 1, null],
      ["register", "ignored", 110, 200, 41, 41, 1, null],
      ["read", "read", 110, 200, 41, 41, 1, 110],
      ["write", "ok", 130, 200, 42, 41, 2, null],
      ["restart", "restarted", 130, 200, 42, 41, 2, null],
      ["N", "ok", 135, 200, 42, 41, 3, null],
      ["Late", "stale", 135, 200, 42, 41, 3, null],
      ["Future", "ok", 140, 200, 43, 41, 4, null],
    ],
  ],
];
const winners = [2, 1, 1, 2, 2, 2, 2, 2, 3, 2, 2, 1];

async function go(p: Page, level: number) {
  await p.goto("/?game=" + id + "&level=" + level);
  await expect(root(p)).toHaveAttribute("data-level", String(level));
}
async function step(p: Page, m: boolean, n: number) {
  for (let i = 0; i < n; i++) await hit(m, b(p, "处理下一条"));
}
async function choose(p: Page, m: boolean, option: number) {
  await hit(m, b(p, "方案 " + option));
  await expect(root(p)).toHaveAttribute("data-choice", String(option));
}
for (let base = 0; base < 12; base += 4)
  test(
    "Verify all choices on boards " + (base + 1) + "–" + (base + 4),
    async ({ page, isMobile }) => {
      const errors = captureErrors(page),
        r = root(page),
        scores = meter(page);
      await openGame(page, title);
      for (let level = base; level < base + 4; level++) {
        await chooseLevel(page, level);
        for (const [opt, trace] of replays[level].entries()) {
          if (opt) await hit(isMobile, b(page, "重来"));
          await choose(page, isMobile, opt + 1);
          for (const [label, result, x, y, ex, ey, applied, read] of trace) {
            await step(page, isMobile, 1);
            await expect(event(page, label)).toHaveAttribute(
              "data-outcome",
              result,
            );
            if (read !== null)
              await expect(event(page, label)).toHaveAttribute(
                "data-read",
                String(read),
              );
            for (const [key, value] of [
              ["x", x],
              ["y", y],
              ["ex", ex],
              ["ey", ey],
              ["applied", applied],
            ] as const) {
              expect(await scores.getAttribute("data-" + key)).toBe(
                String(value),
              );
            }
          }
          const passed = winners[level] === opt + 1;
          await expect(r).toHaveAttribute("data-won", String(passed));
          if (!passed)
            await expect(
              r.locator('.sh-goals [data-result="fail"]').first(),
            ).toBeVisible();
        }
      }
      expect(errors).toEqual([]);
    },
  );

test("Early read and correct handoff both write twice but end at different scores", async ({
  page,
  isMobile,
}, info) => {
  await go(page, 4);
  await step(page, isMobile, 1);
  await expect(meter(page)).toHaveAttribute("data-issued", "42");
  await expect(meter(page)).toHaveAttribute("data-ex", "41");
  await step(page, isMobile, 4);
  await expect(event(page, "A")).toHaveAttribute("data-outcome", "ok");
  await expect(event(page, "write")).toHaveAttribute("data-outcome", "ok");
  await expect(event(page, "write")).toHaveAttribute("data-write", "120");
  await expect(meter(page)).toHaveAttribute("data-applied", "2");
  await choose(page, isMobile, 2);
  await step(page, isMobile, 5);
  await expect(event(page, "write")).toHaveAttribute("data-write", "130");
  await expect(meter(page)).toHaveAttribute("data-applied", "2");
  if (isMobile) {
    await page.setViewportSize({ width: 360, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await root(page)
      .locator(".sh-panel")
      .screenshot({
        path: info.outputPath("handoff-360.png"),
        animations: "disabled",
      });
  }
  await hit(isMobile, b(page, "查看第 4 条"));
  await expect(meter(page)).toHaveAttribute("data-x", "110");
});

test("A replay shows 110 while the board stays at 120; use IDs, not only final totals", async ({
  page,
  isMobile,
}, info) => {
  await go(page, 9);
  await choose(page, isMobile, 3);
  await step(page, isMobile, 3);
  await expect(event(page, "Ar")).toHaveAttribute("data-reply", "110");
  await expect(event(page, "Ar")).toContainText("原回执 110，当前 120");
  await expect(meter(page)).toHaveAttribute("data-x", "120");
  if (isMobile) {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await root(page)
      .locator(".sh-panel")
      .screenshot({
        path: info.outputPath("receipt-390.png"),
        animations: "disabled",
      });
  }
  await go(page, 11);
  await step(page, isMobile, 3);
  await expect(meter(page)).toHaveAttribute("data-ex", "42");
  await expect(meter(page)).toHaveAttribute("data-ey", "41");
  await expect(event(page, "AY")).toHaveAttribute("data-outcome", "ok");
  await go(page, 12);
  await choose(page, isMobile, 2);
  await step(page, isMobile, 9);
  await expect(meter(page)).toHaveAttribute("data-x", "135");
  await expect(page.locator('.sh-goals [data-result="fail"]')).toHaveCount(1);
  await expect(page.locator('.sh-goals [data-result="fail"]')).toContainText(
    "实际：100",
  );
});

test("Normal lobby resumes partial choice; undo, reset and advance", async ({
  page,
  isMobile,
}) => {
  await openGame(page, title);
  await chooseLevel(page, 7);
  await choose(page, isMobile, 2);
  await step(page, isMobile, 2);
  await hit(isMobile, b(page, "撤销"));
  await expect(root(page)).toHaveAttribute("data-through", "1");
  await hit(isMobile, b(page, "重置回放"));
  await expect(root(page)).toHaveAttribute("data-through", "0");
  await expect(root(page)).toHaveAttribute("data-choice", "2");
  await step(page, isMobile, 2);
  await page.reload();
  await page.getByRole("textbox", { name: "搜索游戏" }).fill(title);
  await hit(isMobile, b(page, "开始玩" + title));
  await expect(root(page)).toHaveAttribute("data-level", "8");
  await expect(root(page)).toHaveAttribute("data-choice", "2");
  await expect(root(page)).toHaveAttribute("data-through", "2");
  await step(page, isMobile, 1);
  await expect(root(page)).toHaveAttribute("data-won", "true");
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
    .toContain(7);
  await hit(isMobile, b(page, "下一关"));
  await expect(root(page)).toHaveAttribute("data-level", "9");
  expect(
    await page.evaluate((k) => localStorage.getItem(k + ".selected"), save),
  ).toBe("8");
});
