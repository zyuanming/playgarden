// SPDX-License-Identifier: GPL-3.0-only
import {expect,test,type Locator,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const id="photo-booking-desk",title="摄影社预约台";
const root=(p:Page)=>p.locator(".photo-booking-desk");
const btn=(p:Page,n:string)=>p.getByRole("button",{name:n,exact:true});
const hit=(m:boolean,l:Locator)=>m?l.tap():l.press("Enter");
const desk=(p:Page,d:string)=>root(p).locator('[data-desk="'+d+'"]');
const action=(p:Page,a:string)=>root(p).locator('[data-action="'+a+'"]');
const result=(p:Page,s:string)=>expect(root(p)).toHaveAttribute("data-result",s);
const at=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-level",String(k));
const direct=(p:Page,k:number)=>p.goto("/?game="+id+"&level="+k);
const complete=(p:Page)=>p.evaluate(k=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.["photo-booking-desk"]??[]) as number[],STORAGE_KEY);
const winners=[
  ["","commit"],["","abort"],["","wait"],["","wait"],["camera","commit"],["coordinator","abort"],
  ["coordinator","abort"],["","wait"],["tripod","commit"],["camera","abort"],["coordinator","commit"],["","wait"],
];

test("solves all twelve bookings on keyboard or 360 px touch",async({page,isMobile})=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  const errors=captureErrors(page);
  await openGame(page,title);
  for(const [j,[d,a]] of winners.entries()){
    if(j)await chooseLevel(page,j);
    await at(page,j+1);
    if(d)await hit(isMobile,desk(page,d));
    await hit(isMobile,action(page,a));
    await result(page,"pass");
  }
  await expect.poll(()=>complete(page)).toHaveLength(12);
  expect(errors).toEqual([]);
});

test("Level 3 has identical local evidence and opposite legal outcomes, with a seat still held",async({page,isMobile},info)=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  const errors=captureErrors(page);
  await direct(page,3);await at(page,3);
  await expect(root(page).locator(".pb-world")).toHaveCount(0);
  await expect(root(page).locator(".pb-empty")).toContainText("没有来信");
  if(!isMobile)await action(page,"commit").focus();
  if(!isMobile)await expect(action(page,"commit")).toBeFocused();
  await hit(isMobile,action(page,"commit"));
  await result(page,"fail");
  await expect(root(page).locator("[data-world]")).toHaveCount(2);
  await expect(root(page).locator('[data-world="commit"]')).toContainText("协调台记录：全局提交");
  await expect(root(page).locator('[data-world="abort"]')).toContainText("协调台记录：全局中止");
  await hit(isMobile,action(page,"abort"));await result(page,"fail");
  await hit(isMobile,action(page,"wait"));await result(page,"pass");
  await expect(root(page)).toHaveAttribute("data-seat","保留占位");
  await expect(root(page).locator(".pb-empty")).toContainText("没有来信");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(isMobile)await page.screenshot({path:info.outputPath("photo-l3-360.png"),fullPage:true,animations:"disabled"});
  expect(errors).toEqual([]);
});

test("old receipts, a local refusal, and prepared status never authorize a decision",async({page,isMobile})=>{
  await direct(page,7);await at(page,7);
  await expect(root(page).locator('[data-tx="41"]')).toContainText("旧单，不适用");
  await hit(isMobile,action(page,"commit"));await result(page,"fail");
  await hit(isMobile,desk(page,"coordinator"));
  await expect(root(page).locator('[data-tx="48"]')).toContainText("全局中止");
  await hit(isMobile,action(page,"abort"));await result(page,"pass");

  await direct(page,8);await at(page,8);
  await expect(desk(page,"coordinator")).toBeDisabled();
  await hit(isMobile,desk(page,"tripod"));
  await expect(root(page).locator('[data-source="tripod"]')).toContainText("本地拒绝");
  await hit(isMobile,action(page,"abort"));await result(page,"fail");
  await hit(isMobile,action(page,"wait"));await result(page,"fail");
  await hit(isMobile,btn(page,"撤销最近查询"));
  await hit(isMobile,action(page,"wait"));await result(page,"pass");

  await direct(page,9);await at(page,9);
  await hit(isMobile,desk(page,"camera"));
  await expect(root(page).locator('[data-source="camera"]')).toContainText("只有准备回执");
  await expect(desk(page,"tripod")).toBeDisabled();
  await hit(isMobile,btn(page,"撤销最近查询"));await hit(isMobile,desk(page,"tripod"));
  await hit(isMobile,action(page,"commit"));await result(page,"pass");
});

test("finale preserves both expensive guesses and the exact draft across refresh",async({page,isMobile},info)=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  const errors=captureErrors(page);
  await openGame(page,title);await chooseLevel(page,11);await at(page,12);
  await expect(desk(page,"coordinator")).toBeDisabled();
  await hit(isMobile,desk(page,"camera"));await hit(isMobile,desk(page,"tripod"));
  await page.reload();await openGame(page,title);await at(page,12);
  await expect(root(page)).toHaveAttribute("data-cost","2");
  await expect(root(page).locator('[data-kind="status"]')).toHaveCount(2);
  await expect(root(page).locator('[data-tx="52"]')).toContainText("旧单，不适用");
  await expect(root(page).locator('[data-kind="yes"]')).toContainText("同意票");
  if(isMobile)await page.screenshot({path:info.outputPath("photo-l12-360.png"),fullPage:true,animations:"disabled"});
  await hit(isMobile,action(page,"commit"));await result(page,"fail");
  await hit(isMobile,action(page,"wait"));await result(page,"fail");
  await hit(isMobile,btn(page,"撤销最近查询"));await hit(isMobile,btn(page,"撤销最近查询"));
  await expect(root(page)).toHaveAttribute("data-cost","0");
  await hit(isMobile,action(page,"wait"));await result(page,"pass");
  await expect.poll(()=>complete(page)).toContain(11);
  expect(errors).toEqual([]);
});
