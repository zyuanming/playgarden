// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";

const slug = "threshold-console";
const title = "双门槛控制台";
const selected = "playgarden.threshold-console.v1.selected";
const gamePath = (n: number) => `/?game=${slug}&level=${n}`;
const copyLink = (p: Page) => p.getByRole("button", { name: "复制关卡链接" });
const copyStatus = (p: Page) => p.locator(".copy-board-link").getByRole("status");
const levelAt = (p: Page, n: number) =>
  expect(p.locator(".threshold-console")).toHaveAttribute("data-level", String(n));
const hit = (l: Locator, touch: boolean) => touch ? l.tap() : l.press("Enter");

test("the real clipboard gets the current board, not the address-bar board or saves", async ({ page, browser, context, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
  const errors = captureErrors(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  if (isMobile) {
    await page.addInitScript((key) => localStorage.setItem(key, "9"), selected);
    await page.goto(gamePath(2) + "&unrelated=1#old");
    await levelAt(page, 2);
  } else {
    await openGame(page, title);
  }
  const originUrl = page.url();
  const historyBefore = await page.evaluate(() => history.length);
  for (const level of [7, isMobile ? 100 : 8]) {
    await chooseLevel(page, level - 1);
    await levelAt(page, level);
    await expect(copyStatus(page)).toBeEmpty();
    const before = await page.evaluate(() => JSON.stringify(localStorage));
    await hit(copyLink(page), isMobile);
    await expect(copyStatus(page)).toHaveText("已复制关卡链接");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(new URL(gamePath(level), originUrl).href);
    expect(page.url()).toBe(originUrl);
    expect(await page.evaluate(() => history.length)).toBe(historyBefore);
    expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(before);

    const clean = await browser.newContext();
    try {
      const guest = await clean.newPage();
      await guest.goto(copied);
      await expect(guest.getByRole("heading", { name: title, exact: true })).toBeVisible();
      await levelAt(guest, level);
    } finally {
      await clean.close();
    }
  }
  if (isMobile) {
    expect(await page.evaluate(key => localStorage.getItem(key), selected)).toBe("9");
    await page.reload();
    await levelAt(page, 2);
  }
  expect(errors).toEqual([]);
});

test("clipboard denial exposes a selectable link; only numbered modes show the control", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => { throw new DOMException("Denied", "NotAllowedError"); } },
    });
  });
  await page.goto(gamePath(2));
  await chooseLevel(page, 6);
  await hit(copyLink(page), isMobile);
  await expect(copyStatus(page)).toHaveText("无法自动复制，可手动复制下方链接。");
  const field = page.getByRole("textbox", { name: "关卡链接", exact: true });
  await expect(field).toHaveValue(new URL(gamePath(7), page.url()).href);
  await field.focus();
  expect(await field.evaluate((node: HTMLInputElement) =>
    node.readOnly && node.selectionStart === 0 && node.selectionEnd === node.value.length
  )).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (isMobile) await page.screenshot({ path: info.outputPath("copy-board-360.png"), animations: "disabled" });
  await chooseLevel(page, 7);
  await expect(field).toHaveCount(0);
  await expect(copyStatus(page)).toBeEmpty();

  await page.goto("/?game=gomoku");
  await expect(page.getByRole("heading", { name: "自由五子棋", exact: true })).toBeVisible();
  await expect(copyLink(page)).toHaveCount(0);
  await hit(page.getByRole("button", { name: "棋形练习", exact: true }), isMobile);
  await expect(copyLink(page)).toBeVisible();
  await hit(page.getByRole("button", { name: "自由对弈", exact: true }), isMobile);
  await expect(copyLink(page)).toHaveCount(0);

  await page.goto("/?game=merge");
  await expect(page.getByRole("heading", { name: "2048", exact: true })).toBeVisible();
  await expect(copyLink(page)).toHaveCount(0);
});
