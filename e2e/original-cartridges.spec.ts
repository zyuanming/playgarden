// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors } from "./helpers";

const collection = "original-cartridges";
const route = `/?collection=${collection}`;
const chip = (page: Page) => page.getByRole("button", { name: "原版卡带", exact: true });
const cards = (page: Page) => page.getByRole("region", { name: "游戏列表" }).getByRole("article");
const card = (page: Page, title: string) => cards(page).filter({
  has: page.getByRole("heading", { name: title, exact: true }),
});
const search = (page: Page) => page.getByRole("textbox", { name: "搜索游戏" });
const count = (page: Page) => page.locator(".catalog-count");
const action = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const hit = (target: Locator, isMobile: boolean) => isMobile ? target.tap() : target.press("Enter");

test("the cartridge chip composes with filters and preserves saved progress and share URLs", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
  const errors = captureErrors(page);
  const otherURL = "/?utm_source=one%26two&view=keep#details";
  await page.goto(otherURL);
  const url = () => new URL(page.url());
  await expect(chip(page)).toHaveAttribute("aria-pressed", "false");
  await expect(cards(page)).toHaveCount(12);
  await expect(count(page)).toHaveText(/^\d+ 款可玩游戏 · \d+ 个关卡 · 无尽模式$/);
  await hit(action(page, "再看看更多游戏"), isMobile);
  await expect(cards(page)).toHaveCount(24);
  await page.evaluate(() => {
    const key = "playgarden.progress.v2";
    const p = JSON.parse(localStorage.getItem(key)!);
    p.favorites = ["ucity", "domino-archive"];
    p.completed["domino-archive"] = [0, 1];
    localStorage.setItem(key, JSON.stringify(p));
    localStorage.setItem("playgarden:retro:sram:ucity:v1-full", "31".repeat(131072));
    localStorage.setItem("playgarden:retro:sram:big2small:v1", "19".repeat(8192));
  });
  await page.reload();
  const storage = () => page.evaluate(() => JSON.stringify(localStorage));
  const originalStorage = await storage();
  await hit(action(page, "再看看更多游戏"), isMobile);
  await expect(cards(page)).toHaveCount(24);
  const beforeHistory = await page.evaluate(() => history.length);
  await hit(chip(page), isMobile);
  await expect(chip(page)).toHaveAttribute("aria-pressed", "true");
  expect(url().searchParams.getAll("collection")).toEqual([collection]);
  expect(url().searchParams.get("utm_source")).toBe("one&two");
  expect(url().searchParams.get("view")).toBe("keep");
  expect(url().hash).toBe("#details");
  const collectionUrl = page.url();
  await expect(count(page)).toHaveText(/^\d+ 款可玩游戏$/);
  for (const name of ["Big2Small", "µCity", "Bit Bang"]) await expect(card(page, name)).toBeVisible();
  await expect(card(page, "Bit Bang").getByText(/64 道二进制谜题/)).toBeVisible();
  await expect(card(page, "骨牌复原局")).toHaveCount(0);
  await expect(card(page, "Descensus 2")).toHaveCount(0);
  const saved = await cards(page).getByRole("heading", { level: 2 }).allTextContents();
  await page.getByLabel("游戏排序").selectOption("newest");
  const sorted = await cards(page).getByRole("heading", { level: 2 }).allTextContents();
  if (saved.length < 12) expect(sorted).toEqual(saved.slice().reverse());
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: info.outputPath("original-cartridges.png") });

  await hit(action(page, "科学实验"), isMobile);
  await expect(card(page, "µCity")).toBeVisible();
  await expect(card(page, "Bit Bang")).toHaveCount(0);
  await hit(action(page, "数字推理"), isMobile);
  await expect(card(page, "Bit Bang")).toBeVisible();
  await expect(card(page, "µCity")).toHaveCount(0);
  await hit(action(page, "全部"), isMobile);
  await search(page).fill("µCity");
  await page.getByLabel("筛选难度").selectOption("进阶");
  await expect(page.getByRole("heading", { name: "当前筛选没有匹配的原版卡带" })).toBeVisible();
  await page.getByLabel("筛选难度").selectOption("全部难度");
  await expect(cards(page)).toHaveCount(1);
  await expect(card(page, "µCity")).toBeVisible();

  await search(page).fill("");
  await hit(action(page, "我的收藏"), isMobile);
  await expect(cards(page)).toHaveCount(1);
  await expect(card(page, "µCity")).toBeVisible();
  await search(page).fill("骨牌复原局");
  await expect(page.getByRole("heading", { name: "当前筛选没有匹配的原版卡带" })).toBeVisible();
  await hit(action(page, "取消原版卡带筛选"), isMobile);
  await expect(chip(page)).toHaveAttribute("aria-pressed", "false");
  await expect(search(page)).toHaveValue("骨牌复原局");
  await expect(card(page, "骨牌复原局")).toBeVisible();
  expect(url().searchParams.has("collection")).toBe(false);
  expect(url().searchParams.get("utm_source")).toBe("one&two");
  expect(url().hash).toBe("#details");
  expect(await page.evaluate(() => history.length)).toBe(beforeHistory);
  expect(await storage()).toBe(originalStorage);

  await search(page).fill("");
  await hit(action(page, "游戏大厅"), isMobile);
  await expect(cards(page)).toHaveCount(12);
  await hit(chip(page), isMobile);
  await page.reload();
  expect(page.url()).toBe(collectionUrl);
  await expect(chip(page)).toHaveAttribute("aria-pressed", "true");
  expect(await storage()).toBe(originalStorage);
  expect(errors).toEqual([]);
});

test("shared collections return from a cartridge and copied numbered boards stay independent", async ({ page, context, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
  const errors = captureErrors(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await expect(chip(page)).toHaveAttribute("aria-pressed", "false");
  await page.goto(`${route}&game=bit-bang&other=keep#here`);
  await expect(page.getByRole("heading", { name: "Bit Bang", exact: true })).toBeVisible();
  await expect(action(page, "启动原版")).toBeVisible();
  const back = action(page, "返回游戏大厅");
  await hit(back, isMobile);
  const expectedLobby = new URL(`${route}&other=keep#here`, page.url()).href;
  expect(page.url()).toBe(expectedLobby);
  await expect(chip(page)).toHaveAttribute("aria-pressed", "true");
  await expect(card(page, "Bit Bang")).toBeVisible();
  await page.goBack();
  await expect(chip(page)).toHaveAttribute("aria-pressed", "false");
  await page.goForward();
  expect(page.url()).toBe(expectedLobby);
  await expect(chip(page)).toHaveAttribute("aria-pressed", "true");
  await hit(action(page, "开始玩µCity"), isMobile);
  await expect(page.getByRole("heading", { name: "µCity", exact: true })).toBeVisible();
  await hit(back, isMobile);
  await expect(chip(page)).toHaveAttribute("aria-pressed", "true");

  await page.goto(`${route}&game=domino-archive&level=2`);
  await expect(page.locator(".da")).toHaveAttribute("data-board", "2");
  await hit(action(page, "复制关卡链接"), isMobile);
  await expect(page.getByText("已复制关卡链接", { exact: true })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(new URL("/?game=domino-archive&level=2", page.url()).href);
  await page.goto(copied);
  await expect(page.locator(".da")).toHaveAttribute("data-board", "2");
  await hit(back, isMobile);
  await expect(chip(page)).toHaveAttribute("aria-pressed", "false");
  await expect(cards(page)).toHaveCount(12);

  for (const invalid of ["/?collection=unknown", `${route}&collection=${collection}`]) {
    await page.goto(invalid);
    await expect(chip(page)).toHaveAttribute("aria-pressed", "false");
    await expect(cards(page)).toHaveCount(12);
  }
  expect(errors).toEqual([]);
});
