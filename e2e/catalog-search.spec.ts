// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator } from "@playwright/test";
import { captureErrors, chooseLevel } from "./helpers";

test("original names find the same games with filters and resume intact", async ({ page, isMobile }, info) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 820 });
  const errors = captureErrors(page);
  const search = page.getByRole("textbox", { name: "搜索游戏" });
  const cards = page.getByRole("region", { name: "游戏列表" }).getByRole("article");
  const heading = (name: string) => cards.getByRole("heading", { name, exact: true });
  const control = (name: string) => page.getByRole("button", { name, exact: true });
  const hit = (target: Locator) => isMobile ? target.tap() : target.click();
  const froggy = "弹性盒子青蛙";
  const lobby = new URL("?utm_source=search#catalog", String(info.project.use.baseURL)).href;

  await page.goto(lobby);
  await expect(cards).toHaveCount(12);
  const featured = await cards.getByRole("heading").allTextContents();
  for (const [query, title] of [
    ["Flexbox Froggy", froggy],
    [" ＣＳＳ　Ｄｉｎｅｒ ", "CSS 选择器餐厅"],
    ["THE EVOLUTION OF TRUST", "信任的进化"],
    ["gridland", "格境求生"],
    ["A Dark Room", "小黑屋远行"],
    ["电梯调度员", "电梯调度员"],
    ["ucity", "µCity"],
    ["μCity", "µCity"],
    ["hex a hop", "Hex-a-Hop"],
  ]) {
    await search.fill(query);
    await expect(heading(title)).toBeVisible();
  }
  await expect(cards).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("hex-a-hop-search.png"), animations: "disabled" });

  await hit(control("原版卡带"));
  await expect(cards).toHaveCount(0);
  await expect(search).toHaveValue("hex a hop");
  await search.fill("");
  await expect(heading("Bit Bang")).toBeVisible();
  const cartridgeOrder = await cards.getByRole("heading").allTextContents();
  await search.fill("bit bang");
  await expect(cards).toHaveCount(1);
  await expect(heading("Bit Bang")).toBeVisible();
  await search.fill(" 　");
  await expect(cards).toHaveCount(cartridgeOrder.length);
  expect(await cards.getByRole("heading").allTextContents()).toEqual(cartridgeOrder);
  await hit(control("原版卡带"));
  await expect(cards).toHaveCount(12);
  expect(await cards.getByRole("heading").allTextContents()).toEqual(featured);

  await search.fill(" — . ");
  await expect(cards).toHaveCount(0);
  await search.fill("zz-no-such-game-xyz");
  await expect(cards).toHaveCount(0);
  await search.fill("Flexbox Froggy");
  await page.getByLabel("筛选难度").selectOption("进阶");
  await expect(cards).toHaveCount(0);
  await page.getByLabel("筛选难度").selectOption("全部难度");
  await expect(heading(froggy)).toBeVisible();
  await hit(control(`开始玩${froggy}`));
  await expect(page.locator("[data-froggy-ready]")).toHaveAttribute("data-froggy-ready", "true");
  await chooseLevel(page, 1);
  await expect(page.locator("[data-froggy-ready]")).toHaveAttribute("data-froggy-ready", "true");
  await hit(control("返回游戏大厅"));
  await expect(search).toHaveValue("Flexbox Froggy");
  expect(page.url()).toBe(lobby);
  await hit(control(`开始玩${froggy}`));
  await expect(page.locator(".game-main")).toHaveAttribute("data-level", "1");
  await expect(page.locator("[data-froggy-ready]")).toHaveAttribute("data-froggy-ready", "true");
  await page.screenshot({ path: info.outputPath("froggy-resume.png"), animations: "disabled" });
  expect(errors).toEqual([]);
});
