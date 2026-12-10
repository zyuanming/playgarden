// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { LEGACY_STORAGE_KEY, STORAGE_KEY } from "../src/lib/progress";

const id = "domino-archive";
const title = "骨牌复原局";
const resume = "playgarden.domino-archive.v1.selected";
const pairs = JSON.parse(
  readFileSync(
    new URL("../src/games/dominoArchiveLevels.json", import.meta.url),
    "utf8",
  ),
) as { solution: [number, number][] }[];

const path = (level: number) => `/?game=${id}&level=${level}`;
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const press = (control: Locator, touch: boolean) =>
  touch ? control.tap() : control.click();
const progress = (p: Page) =>
  p.evaluate(
    ({ key, id, resume }) => {
      const p = JSON.parse(localStorage.getItem(key) ?? "null");
      return {
        levels: p?.completed?.[id] ?? [],
        muted: p?.muted ?? false,
        favorite: p?.favorites?.includes(id) ?? false,
        resume: localStorage.getItem(resume),
      };
    },
    { key: STORAGE_KEY, id, resume },
  );
async function prepareBoard(p: Page, level: number, touch: boolean) {
  if (touch) await p.setViewportSize({ width: 360, height: 820 });
  await p.goto(path(level));
  for (const pair of pairs[level - 1].solution)
    for (const n of pair)
      await press(p.locator(`.da-board [data-cell="${n}"]`), touch);
}
const submit = (p: Page, touch: boolean) => press(button(p, "核对整盘"), touch);
const won = async (p: Page) =>
  expect(p.locator(".da")).toHaveAttribute("data-won", "true");

test.beforeEach(async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
});

test("mute in an existing lobby keeps a shared-board win and its separate resume slot", async ({
  page: lobby,
  context,
  isMobile,
}, info) => {
  await lobby.goto("/");
  const search = lobby.getByRole("textbox", { name: "搜索游戏" });
  await search.fill(title);
  await lobby.evaluate((key) => localStorage.setItem(key, "3"), resume);

  const board = await context.newPage();
  await prepareBoard(board, 1, isMobile);
  await submit(board, isMobile);
  await won(board);
  await expect.poll(() => progress(board)).toMatchObject({ levels: [0] });

  await press(button(lobby, "静音"), isMobile);
  await expect
    .poll(() => progress(lobby))
    .toEqual({
      levels: [0],
      muted: true,
      favorite: false,
      resume: "3",
    });
  await expect(button(board, "开启声音")).toBeVisible();

  await lobby.reload();
  await search.fill(title);
  await press(button(lobby, `开始玩${title}`), isMobile);
  await expect(lobby.locator(".game-main")).toHaveAttribute("data-level", "3");
  await expect(lobby.locator(".da")).toHaveAttribute("data-board", "4");
  await expect(lobby.getByText("1/200 已完成", { exact: true })).toBeVisible();
  if (isMobile) {
    expect(
      await lobby.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await lobby.screenshot({ path: info.outputPath("resume-at-360.png") });
  }
});

test("two real wins wait on the same lock and both reach the ledger", async ({
  page: a,
  context,
  isMobile,
}) => {
  const b = await context.newPage();
  await prepareBoard(a, 1, isMobile);
  await prepareBoard(b, 2, isMobile);
  // Hold the actual cross-tab lock so both actions must be pending together.
  await a.evaluate(async (name) => {
    await new Promise<void>((held) => {
      void navigator.locks.request(
        name,
        () =>
          new Promise<void>((release) => {
            window.addEventListener("progress-test-release", () => release(), {
              once: true,
            });
            held();
          }),
      );
    });
  }, STORAGE_KEY);
  try {
    // Dispatch close together without competing for real pointer focus.
    await Promise.all([
      button(a, "核对整盘").evaluate((node: HTMLButtonElement) => node.click()),
      button(b, "核对整盘").evaluate((node: HTMLButtonElement) => node.click()),
    ]);
    await Promise.all([won(a), won(b)]);
    await expect
      .poll(() =>
        a.evaluate(
          async (name) =>
            (await navigator.locks.query()).pending?.filter(
              (entry) => entry.name === name,
            ).length,
          STORAGE_KEY,
        ),
      )
      .toBe(2);
    expect((await progress(b)).levels).toEqual([]);
  } finally {
    await a.evaluate(() =>
      window.dispatchEvent(new Event("progress-test-release")),
    );
  }
  await expect
    .poll(() => progress(a))
    .toMatchObject({ levels: [0, 1], resume: null });
  await expect(a.getByText("2/200 已完成", { exact: true })).toBeVisible();
  await expect(b.getByText("2/200 已完成", { exact: true })).toBeVisible();
});

test("removing a favorite stays removed after a second page records a win", async ({
  page: lobby,
  context,
  isMobile,
}) => {
  await lobby.goto("/");
  await lobby.getByRole("textbox", { name: "搜索游戏" }).fill(title);
  await press(button(lobby, `收藏${title}`), isMobile);
  await expect.poll(() => progress(lobby)).toMatchObject({ favorite: true });
  const board = await context.newPage();
  await prepareBoard(board, 1, isMobile);
  await press(button(lobby, `取消收藏${title}`), isMobile);
  await expect.poll(() => progress(board)).toMatchObject({ favorite: false });
  await submit(board, isMobile);
  await won(board);
  await expect
    .poll(() => progress(lobby))
    .toEqual({
      favorite: false,
      levels: [0],
      muted: false,
      resume: null,
    });
  await expect(button(lobby, `收藏${title}`)).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

test("legacy state is read-only on load; an unsaved action rebases on retry", async ({
  context,
  page,
  isMobile,
}) => {
  await context.addInitScript(
    ({ key, legacy, id }) => {
      const original = Storage.prototype.setItem;
      // The fallback must still rebase sequential writes when Web Locks are unavailable.
      Object.defineProperty(navigator, "locks", { value: undefined });
      if (localStorage.getItem(legacy) === null)
        original.call(
          localStorage,
          legacy,
          JSON.stringify({
            version: 1,
            favorites: [],
            completed: { [id]: [0] },
            muted: false,
          }),
        );
      Storage.prototype.setItem = function (name, value) {
        if (name === key && document.querySelector("[data-test-save-blocked]"))
          throw new DOMException(
            "Test progress storage blocked",
            "QuotaExceededError",
          );
        original.call(this, name, value);
      };
    },
    { key: STORAGE_KEY, legacy: LEGACY_STORAGE_KEY, id },
  );

  await page.goto(path(2));
  await expect(page.getByText("1/200 已完成", { exact: true })).toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
  ).toBeNull();
  await page.evaluate(() =>
    document.body.toggleAttribute("data-test-save-blocked", true),
  );
  await press(button(page, "静音"), isMobile);
  await expect(button(page, "开启声音")).toBeVisible();
  await expect(page.locator(".storage-warning")).toBeVisible();
  const other = await context.newPage();
  await prepareBoard(other, 2, isMobile);
  await submit(other, isMobile);
  await won(other);
  await expect
    .poll(() => progress(other))
    .toMatchObject({ levels: [0, 1], muted: false });
  await expect(button(page, "开启声音")).toBeVisible();
  await expect(page.locator(".storage-warning")).toBeVisible();

  await page.evaluate(() => {
    document.body.removeAttribute("data-test-save-blocked");
    window.dispatchEvent(new Event("focus"));
  });
  await expect
    .poll(() => progress(other))
    .toMatchObject({ levels: [0, 1], muted: true });
  await expect(page.locator(".storage-warning")).toHaveCount(0);
});
