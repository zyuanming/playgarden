// SPDX-License-Identifier: GPL-3.0-only
import {expect,test,type Locator,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const slug="gray-dial-inspector",title="旋钮校验台";
const root=(p:Page)=>p.locator(".gray-dial-inspector");
const card=(p:Page,c:number)=>root(p).locator('[data-card="'+c+'"]');
const btn=(p:Page,n:string)=>root(p).getByRole("button",{name:n,exact:true});
const hit=(m:boolean,l:Locator)=>m?l.tap():l.press("Enter");
const at=(p:Page,i:number)=>expect(root(p)).toHaveAttribute("data-level",String(i));
const result=(p:Page,r:string)=>expect(root(p)).toHaveAttribute("data-result",r);
const direct=async(p:Page,i:number)=>{await p.goto("/?game="+slug+"&level="+i);await at(p,i);};
const narrow=async(p:Page,m:boolean)=>{if(m)await p.setViewportSize({width:360,height:820});};
const noOverflow=async(p:Page)=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
async function submit(p:Page,m:boolean,c:number,r:string){await hit(m,card(p,c));await hit(m,btn(p,"提交校验"));await result(p,r);}

test("all twelve winning cards work with save progress",async({page,isMobile})=>{
  await narrow(page,isMobile);const errors=captureErrors(page);await openGame(page,title);
  for(const [i,win] of [3,3,1,4,2,3,3,2,4,1,3,4].entries()){
    if(i)await chooseLevel(page,i);
    await at(page,i+1);await submit(page,isMobile,win,"pass");
  }
  const complete=()=>page.evaluate(([k,s])=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.[s]??[]) as number[],[STORAGE_KEY,slug]);
  await expect.poll(complete).toEqual(Array.from({length:12},(_,i)=>i));expect(errors).toEqual([]);
});

test("mixed heads differ with disk mapping, reversal and padded wrap",async({page,isMobile})=>{
  await narrow(page,isMobile);await direct(page,1);await submit(page,isMobile,3,"pass");
  await expect(root(page).locator("[data-read]")).toContainText("111，按本张码盘查到第 7 格");
  await direct(page,2);await submit(page,isMobile,3,"pass");
  await expect(root(page).locator("[data-read]")).toContainText("110，按本张码盘查到第 4 格");
  await direct(page,3);await submit(page,isMobile,1,"pass");
  await expect(root(page).locator("[data-edge-label]")).toContainText("第 4 格 110 → 第 3 格 010");
  await expect(root(page).locator("[data-read]")).toContainText("第 4 格");
  await direct(page,4);await submit(page,isMobile,4,"pass");
  await expect(root(page).locator("[data-wrap]")).toContainText("0000、1000，对应第 0、15 格");
  await noOverflow(page);
});

test("six-slot offcut fails only at seam, saved card retries, and display mapping is separate",async({page,isMobile},info)=>{
  await narrow(page,isMobile);const errors=captureErrors(page);await direct(page,6);
  if(!isMobile){await card(page,1).focus();await expect(card(page,1)).toBeFocused();}
  await hit(isMobile,card(page,1));await page.reload();await at(page,6);
  await expect(card(page,1)).toHaveAttribute("aria-pressed","true");await hit(isMobile,btn(page,"提交校验"));await result(page,"fail");
  await expect(root(page).locator("[data-seam=false][data-flips='1']")).toHaveCount(5);
  await expect(root(page).locator("[data-seam=true][data-flips='3']")).toContainText("111 → 000");
  await expect(root(page).locator("[data-seam=true]")).toContainText("未通过 · 3 位");
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("gray-l6-360.png"),fullPage:true,animations:"disabled"});
  await hit(isMobile,btn(page,"撤销选择"));await expect(btn(page,"提交校验")).toBeDisabled();
  await submit(page,isMobile,3,"pass");await expect(root(page).locator("[data-seam=true]")).toHaveAttribute("data-flips","1");
  await direct(page,7);await submit(page,isMobile,2,"fail");await expect(root(page).locator("[data-flips='1']")).toHaveCount(6);
  await expect(root(page).locator("[data-map=false]")).toContainText("显示第 1 格");
  await submit(page,isMobile,3,"pass");await expect(root(page).locator("[data-map=true]")).toContainText("显示第 5 格");
  await direct(page,8);await submit(page,isMobile,2,"pass");
  await expect(root(page).locator("[data-flips='1']")).toHaveCount(4);await expect(root(page).locator("[data-seam=true]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("missed tick, fault and matching histories stay distinct",async({page,isMobile},info)=>{
  await narrow(page,isMobile);await direct(page,9);await submit(page,isMobile,4,"pass");
  await expect(root(page).locator("[data-tick='2']")).toContainText("未采样");
  await expect(root(page).locator("[data-trace]")).toContainText("000 → 011");
  await direct(page,10);await submit(page,isMobile,1,"pass");await expect(root(page).locator("[data-tick='2']")).toContainText("中位翻转");
  await expect(root(page).locator("[data-trace]")).toContainText("000 → 010");
  await direct(page,11);await submit(page,isMobile,1,"fail");await expect(root(page).locator("[data-trace]")).toContainText("010");
  await expect(root(page).locator("[data-heads=false]")).toBeVisible();
  await submit(page,isMobile,3,"pass");await expect(root(page).locator("[data-heads=true]")).toBeVisible();
  await direct(page,12);await expect(root(page).locator("[data-sample]")).toHaveCount(0);
  await submit(page,isMobile,1,"fail");await expect(root(page).locator("[data-evidence]")).toHaveAttribute("data-evidence","ABC");
  for(const h of ["A","B","C"]){await expect(root(page).locator('[data-history="'+h+'"] [data-sample]')).toHaveText("010");}
  await expect(root(page).locator("[data-history=D] [data-sample]")).toHaveText("001");
  await submit(page,isMobile,4,"pass");await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("gray-l12-360.png"),fullPage:true,animations:"disabled"});
});
