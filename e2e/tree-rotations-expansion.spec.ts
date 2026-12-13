// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator } from "@playwright/test";
import { treeRotationsLevels } from "../src/games/treeRotationsLevels";

test("Tree Rotations keeps old progress and opens the full campaign", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";
  if (mobile) await page.setViewportSize({ width: 360, height: 800 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const id = "tree-rotations";
  const original = Array.from({ length: 11 }, (_, i) => i);
  await page.addInitScript(({ id, original }) => {
    const key = "playgarden.progress.v2";
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify({
        version: 2, completed: { [id]: original }, favorites: [id], muted: true, lastPlayed: id,
      }));
    }
  }, { id, original });
  const main = page.locator(".game-main");
  const board = page.locator("[data-tree-rotations-game]");
  const win = page.getByLabel("通关操作");
  const viewport = board.getByRole("region", { name: "树形图，可横向滚动" });
  const node = (key: number) => board.locator(`[data-tree-node="${key}"]`);
  const turn = (direction: "left" | "right") => board.locator(`[data-tree-rotate="${direction}"]`);
  const cost = board.locator(".tr-metrics > span").nth(2);
  const balance = board.locator(".tr-metrics > span").nth(1);

  const press = (control: Locator) => mobile ? control.tap() : control.click();
  async function open(level?: number) {
    await page.goto(`./?game=${id}${level === undefined ? "" : `&level=${level}`}`);
    await expect(board).toBeVisible();
  }
  async function checkLevel(number: number) {
    await expect(main).toHaveAttribute("data-level", String(number - 1));
    await expect(page.getByLabel("选择关卡").locator("option")).toHaveCount(100);
    await expect(board.locator(".tr-heading")).toContainText(treeRotationsLevels[number - 1].title);
  }
  async function move(key: number, direction: "left" | "right") {
    await press(node(key));
    await expect(node(key)).toHaveAttribute("aria-pressed", "true");
    await expect(turn(direction)).toBeEnabled();
    await press(turn(direction));
  }
  async function solve(number: number) {
    for (const { key, direction } of treeRotationsLevels[number - 1].certificate.moves) {
      await move(key, direction);
    }
    await expect(board).toHaveAttribute("data-tree-rotations-won", "true");
    await expect(win).toContainText(`第 ${number} 关完成了`);
  }
  async function checkSaved(levels: number[]) {
    await expect.poll(() => page.evaluate((id) => {
      const p = JSON.parse(localStorage.getItem("playgarden.progress.v2")!);
      return { levels: p.completed[id], favorites: p.favorites, muted: p.muted };
    }, id)).toEqual({ levels, favorites: [id], muted: true });
  }

  await open();
  await checkLevel(12);
  await checkSaved(original);
  await solve(12);
  const throughTwelve = [...original, 11];
  await checkSaved(throughTwelve);
  await press(win.getByRole("button", { name: "下一关", exact: true }));
  await checkLevel(13);
  await press(page.getByRole("button", { name: "提示", exact: true }));
  await expect(board.locator(".tr-message")).toContainText("最短续解还有 2 次旋转");
  await solve(13);
  const throughThirteen = [...throughTwelve, 12];
  await checkSaved(throughThirteen);
  await page.reload();
  await checkLevel(14);

  await open(79);
  await checkLevel(79);
  await expect(cost).toHaveText("成本 33 / 32");
  const initialTree = await board.getAttribute("data-tree-shape");
  await move(2, "left");
  await expect(cost).toHaveText("成本 28 / 32");
  await expect(balance).toHaveText("每枝平衡 否");
  await expect(board).toHaveAttribute("data-tree-rotations-won", "false");
  await checkSaved(throughThirteen);
  await press(board.locator("[data-tree-undo]"));
  await expect(board).toHaveAttribute("data-tree-shape", initialTree!);
  await solve(79);
  await expect(cost).toHaveText("成本 32 / 32");

  await open(100);
  await checkLevel(100);
  await expect(page).toHaveURL(/game=tree-rotations&level=100$/);
  await expect(node(7)).toHaveAttribute("aria-label", /树根/);
  if (mobile) {
    const layout = await viewport.evaluate((el) => ({
      pageFits: document.documentElement.scrollWidth <= innerWidth,
      canScroll: el.scrollWidth > el.clientWidth,
    }));
    expect(layout).toEqual({ pageFits: true, canScroll: true });
    await press(node(1));
    await expect(board.locator(".tr-selection")).toContainText("已选节点 1");
    await viewport.evaluate((el) => el.scrollIntoView({ block: "start" }));
    const area = (await viewport.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const x = Math.round(area.x + area.width - 34);
    const y = Math.round(area.y + 45);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 8; i++) {
      await new Promise((resolve) => setTimeout(resolve, 30));
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x: x - Math.round((area.width - 72) * i / 8), y }],
      });
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(() => viewport.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
    await press(node(7));
    await expect(board.locator(".tr-selection")).toContainText("已选节点 7");
    await page.screenshot({ path: info.outputPath("tree-rotations-l100-touch.png"), fullPage: true, animations: "disabled" });
    const beforeTap = await board.getAttribute("data-tree-shape");
    await press(turn("right"));
    await expect(board).not.toHaveAttribute("data-tree-shape", beforeTap!);
    await press(board.locator("[data-tree-undo]"));
    await expect(board).toHaveAttribute("data-tree-shape", beforeTap!);
    await session.detach();
  }
  await solve(100);
  await expect(win.getByRole("button", { name: "返回大厅", exact: true })).toBeVisible();
  await checkSaved([...throughThirteen, 78, 99]);
  await open();
  await checkLevel(14);
  expect(errors).toEqual([]);
});
