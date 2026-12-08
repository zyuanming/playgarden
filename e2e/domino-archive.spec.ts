// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";
import { readFileSync } from "node:fs";

const boards = JSON.parse(readFileSync(new URL("../src/games/dominoArchiveLevels.json", import.meta.url), "utf8")) as { solution: [number,number][] }[];

const title="骨牌复原局", slug="domino-archive", draft="playgarden.domino-archive.v1.round.";
const root=(p:Page)=>p.locator(".da");
const cell=(p:Page,n:number)=>root(p).locator('[data-cell="'+n+'"]');
const action=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const hit=(touch:boolean,b:Locator)=>touch?b.tap():b.press("Enter");
const boardPath=(n:number)=>"/?game="+slug+"&level="+n;
const narrow=async (p:Page,touch:boolean)=>{if(touch)await p.setViewportSize({width:360,height:820});};
const at=(p:Page,n:number)=>expect(root(p)).toHaveAttribute("data-board",String(n));
const count=(p:Page,n:number)=>expect(root(p)).toHaveAttribute("data-placed",String(n));
const note=(p:Page)=>root(p).locator(".da-note");
const pair=async(p:Page,touch:boolean,a:number,b:number)=>{
  await hit(touch,cell(p,a));await hit(touch,cell(p,b));
};
const finish=async(p:Page,touch:boolean,n:number)=>{
  for(const [a,b] of boards[n-1].solution) await pair(p,touch,a,b);
  await hit(touch,action(p,"核对整盘"));
  await expect(root(p)).toHaveAttribute("data-won","true");
  await expect(p.getByText("第 "+n+" 关完成了！",{exact:true})).toBeVisible();
};
const noOverflow=async(p:Page)=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);

test("six horizontal tiles look finished but repeat a pair; fix the inventory",async({page,isMobile},info)=>{
  await narrow(page,isMobile);const errors=captureErrors(page);
  await openGame(page,title);await at(page,1);
  await hit(isMobile,action(page,"核对整盘"));await expect(note(page)).toContainText("还有 12 格没铺");
  for(let i=0;i<12;i+=2) await pair(page,isMobile,i,i+1);
  await count(page,6);
  await hit(isMobile,action(page,"核对整盘"));
  await expect(note(page)).toHaveText("格子都铺满了，但 1·2 重复，还缺 1·1、2·2。");
  await expect(root(page)).toHaveAttribute("data-won","false");
  await expect(root(page).locator('[data-count="3"]')).toHaveText("1·2 ×3");
  await expect(root(page).locator('[data-repeat="true"]')).toHaveCount(6);
  await expect(cell(page,2)).toHaveCSS("background-color","rgb(249, 223, 205)");
  await expect(cell(page,0)).toHaveCSS("background-color","rgb(213, 235, 219)");
  await expect(page.getByRole("button",{name:"下一关",exact:true})).toHaveCount(0);
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("domino-wrong-l1-360.png"),fullPage:true,animations:"disabled"});
  await hit(isMobile,action(page,"提示"));await expect(note(page)).toContainText("先看重复的 1·2");
  for(const i of [4,6,8,10])await hit(isMobile,cell(page,i));
  await count(page,2);
  for(const [a,b] of [[4,8],[5,9],[6,10],[7,11]])await pair(page,isMobile,a,b);
  await hit(isMobile,action(page,"核对整盘"));
  await expect(root(page)).toHaveAttribute("data-won","true");
  await hit(isMobile,action(page,"下一关"));await at(page,2);
  await expect.poll(()=>page.evaluate(([key,id])=>JSON.parse(localStorage.getItem(key)??"{}").completed?.[id],[STORAGE_KEY,slug])).toEqual([0]);
  expect(errors).toEqual([]);
});

test("edge navigation, pause, local drafts, undo, and restart",async({page,isMobile})=>{
  await narrow(page,isMobile);await page.goto(boardPath(1));await at(page,1);
  if(!isMobile){
    await cell(page,0).focus();
    await page.keyboard.press("ArrowRight");await page.keyboard.press("ArrowRight");await page.keyboard.press("ArrowRight");
    await expect(cell(page,3)).toBeFocused();
    await page.keyboard.press("ArrowRight");await expect(cell(page,3)).toBeFocused();
    await page.keyboard.press("ArrowUp");await expect(cell(page,3)).toBeFocused();
    await page.keyboard.press("ArrowDown");await expect(cell(page,7)).toBeFocused();
  }
  await pair(page,isMobile,3,4);await count(page,0); // neighbors in the string, not in the board
  await hit(isMobile,cell(page,4)); // deselect
  await pair(page,isMobile,1,0);await count(page,1); // input order does not matter
  await hit(isMobile,action(page,"暂停"));
  await expect(cell(page,1)).toBeDisabled();
  await hit(isMobile,action(page,"继续游戏"));
  await expect(cell(page,1)).toBeEnabled();
  await expect.poll(()=>page.evaluate(k=>localStorage.getItem(k),draft+"0")).toBe("[[0,1]]");
  await page.reload();await at(page,1);await count(page,1);
  await expect(cell(page,0)).toHaveAttribute("data-join","r");
  await pair(page,isMobile,2,3);await count(page,2);
  await hit(isMobile,action(page,"撤销"));await count(page,1);
  await hit(isMobile,action(page,"重来"));await count(page,0);
  await expect.poll(()=>page.evaluate(k=>localStorage.getItem(k),draft+"0")).toBeNull();
});

test("intermediate tiers work and solutions respect their inventories",async({page,isMobile})=>{
  await narrow(page,isMobile);const errors=captureErrors(page);await page.goto(boardPath(13));
  for(const [n,size,total] of [[13,20,10],[60,20,10],[61,30,15],[124,30,15],[125,42,21]]){
    await chooseLevel(page,n-1);await at(page,n);
    await expect(root(page).locator("button[data-cell]")).toHaveCount(size);
    await expect(root(page).locator(".da-ledger span")).toHaveCount(total);
    await finish(page,isMobile,n);await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test("Level 200 is playable at phone width and the copied link opens only the board",async({page,isMobile,browser,context},info)=>{
  await narrow(page,isMobile);await context.grantPermissions(["clipboard-read","clipboard-write"]);
  await page.goto(boardPath(1));await chooseLevel(page,199);await at(page,200);
  await expect(root(page).locator("button[data-cell]")).toHaveCount(42);
  await pair(page,isMobile,...boards[199].solution[0]);await count(page,1);
  await hit(isMobile,action(page,"复制关卡链接"));
  await expect(page.getByText("已复制关卡链接",{exact:true})).toBeVisible();
  const url=await page.evaluate(()=>navigator.clipboard.readText());
  expect(url).toBe(new URL(boardPath(200),page.url()).href);
  expect(new URL(page.url()).searchParams.get("level")).toBe("1");
  const guest=await browser.newContext();
  try{
    const p=await guest.newPage();await narrow(p,isMobile);await p.goto(url);await at(p,200);await count(p,0);
    await finish(p,isMobile,200);
    await expect(root(p).locator('.da-ledger span[data-count="1"]')).toHaveCount(21);
    await noOverflow(p);
    if(isMobile) await p.screenshot({path:info.outputPath("domino-l200-360.png"),fullPage:true,animations:"disabled"});
  } finally {await guest.close();}
});
