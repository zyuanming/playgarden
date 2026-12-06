// SPDX-License-Identifier: GPL-3.0-only
import {expect,test,type Locator,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";
const slug="fenwick-stall-ledger", title="摊位票账";
const root=(p:Page)=>p.locator(".fenwick-ledger");
const card=(p:Page,i:number)=>root(p).locator("[data-card="+JSON.stringify(String(i))+"]");
const button=(p:Page,name:string)=>root(p).getByRole("button",{name,exact:true});
const hit=(m:boolean,l:Locator)=>m?l.tap():l.press("Enter");
const result=(p:Page,v:string)=>expect(root(p)).toHaveAttribute("data-result",v);
const at=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-level",String(k));
const direct=async(p:Page,k:number)=>{await p.goto("/?game="+slug+"&level="+k);await at(p,k);};
const mobile=async(p:Page,m:boolean)=>{if(m)await p.setViewportSize({width:360,height:820});};
const noOverflow=async(p:Page)=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
async function audit(p:Page,m:boolean,i:number,s:string){await hit(m,card(p,i));await hit(m,button(p,"提交审计"));await result(p,s);}

test("all twelve winning plans work in the lobby with saved progress",async({page,isMobile})=>{
  await mobile(page,isMobile);const errors=captureErrors(page);
  await openGame(page,title);
  const winners=[2,3,3,3,1,3,3,2,3,3,4,4];
  for(const [i,win] of winners.entries()){
    if(i)await chooseLevel(page,i);
    await at(page,i+1);await audit(page,isMobile,win,"pass");
  }
  const completed=()=>page.evaluate(([k,s])=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.[s]??[]) as number[],[STORAGE_KEY,slug]);
  await expect.poll(completed).toHaveLength(12);expect(errors).toEqual([]);
});

test("equal totals do not hide the duplicated zero stall; selection resumes",async({page,isMobile},info)=>{
  await mobile(page,isMobile);const errors=captureErrors(page);await direct(page,3);
  if(!isMobile){await card(page,1).focus();await expect(card(page,1)).toBeFocused();}
  await hit(isMobile,card(page,1));await page.reload();await at(page,3);
  await expect(card(page,1)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,button(page,"提交审计"));await result(page,"fail");
  await expect(root(page).locator("[data-cover-stall='5']")).toHaveText("5重复");
  await expect(root(page).locator("[data-total]")).toHaveAttribute("data-total","18");
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("stall-l3-360.png"),fullPage:true,animations:"disabled"});
  await hit(isMobile,button(page,"撤销选择"));
  await expect(button(page,"提交审计")).toBeDisabled();
  await audit(page,isMobile,3,"pass");
  await expect(root(page).locator("[data-total]")).toHaveAttribute("data-total","18");
  expect(errors).toEqual([]);
});

test("stale and out-of-range writes fail even when the receipt agrees",async({page,isMobile})=>{
  await mobile(page,isMobile);
  await direct(page,6);await audit(page,isMobile,1,"fail");
  await expect(root(page).locator("[data-write='1']")).toContainText("漏写 16 格");
  await expect(root(page).locator("[data-total]")).toHaveAttribute("data-total","65");
  await audit(page,isMobile,3,"pass");await expect(root(page).locator("[data-total]")).toHaveAttribute("data-total","65");
  await direct(page,7);await audit(page,isMobile,1,"fail");await expect(root(page).locator("[data-write='1']")).toContainText("16 格（越界）");
  await audit(page,isMobile,3,"pass");
});

test("ticket boundaries and finale audit expose separate failures",async({page,isMobile},info)=>{
  await mobile(page,isMobile);
  await direct(page,10);await audit(page,isMobile,2,"fail");
  const details=root(page).getByText("看票号区间和跳过的账本格",{exact:true});
  await hit(isMobile,details);
  await expect(root(page).locator("[data-ticket-stall='2']")).toContainText("[2, 2) 空");
  await expect(root(page).locator("[data-ticket]")).toContainText("归第 3 摊");
  await audit(page,isMobile,3,"pass");
  await direct(page,11);await audit(page,isMobile,2,"fail");
  await expect(root(page).locator("[data-ticket]")).toContainText("不能用这份账本");
  await audit(page,isMobile,4,"pass");
  await expect(root(page).locator("[data-ticket]")).toContainText("归第 5 摊");
  await direct(page,12);
  await audit(page,isMobile,1,"fail");await expect(root(page).locator("[data-audit=bad]")).toHaveCount(1);
  await expect(root(page).locator("[data-ticket][data-audit=bad]")).toHaveCount(1);
  await audit(page,isMobile,2,"fail");await expect(root(page).locator("[data-write='1'][data-audit=bad]")).toHaveCount(1);
  await expect(root(page).locator("[data-write='2'][data-audit=ok]")).toHaveCount(1);
  await audit(page,isMobile,3,"fail");await expect(root(page).locator("[data-subtract][data-audit=bad]")).toHaveCount(1);
  await audit(page,isMobile,4,"pass");
  await expect(root(page).locator("[data-total]")).toContainText("63 − 31 ＝ 32");
  await expect(root(page).locator("[data-ticket]")).toContainText("归第 14 摊");
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("stall-l12-360.png"),fullPage:true,animations:"disabled"});
});
