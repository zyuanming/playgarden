// SPDX-License-Identifier: GPL-3.0-only
import {expect,test,type Locator,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const id="wal-gem-vault", title="宝石仓库";
const root=(p:Page)=>p.locator(".wal-gem-vault");
const b=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const hit=(m:boolean,l:Locator)=>m?l.tap():l.press("Enter");
const card=(p:Page,k:number)=>root(p).locator('[data-card-option="'+k+'"]');
const step=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-step",String(k));
const at=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-level",String(k));
const view=(p:Page,v:string)=>expect(root(p)).toHaveAttribute("data-view",v);
const result=(p:Page,v:string)=>expect(root(p)).toHaveAttribute("data-result",v);
const direct=(p:Page,k:number)=>p.goto("/?game="+id+"&level="+k);
const disk=(p:Page,ax:number,bx:number)=>expect(root(p).locator("[data-disk]")).toHaveText([String(ax),String(bx)]);
const finish=async (p:Page,m:boolean)=>{
  const end=b(p,"跑到末尾");
  if(await end.isEnabled()) await hit(m,end);
};
const submit=(p:Page,m:boolean)=>hit(m,b(p,"验收工单"));
const next=(p:Page,m:boolean)=>hit(m,b(p,"下一步"));
const save=(p:Page)=>p.evaluate(k=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.["wal-gem-vault"]??[]) as number[],STORAGE_KEY);
const answers=[2,3,3,2,2,3,3,2,4,2,3,3];

test("all 12 boards pass on keyboard or touch",async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  await at(page,1);
  for(const [j,k] of answers.entries()){
    if(j){await chooseLevel(page,j);await at(page,j+1);}
    await hit(isMobile,card(page,k));
    const cutAt=({9:4,10:2,12:7} as Record<number,number>)[j+1];
    if(cutAt){
      for(let x=0;x<cutAt;x++)await next(page,isMobile);
      await hit(isMobile,b(page,"此刻再次断电"));
      await view(page,"restart");
      await finish(page,isMobile);
      await hit(isMobile,b(page,"返回断电前"));
    }
    await finish(page,isMobile);
    if(j===10){
      await hit(isMobile,b(page,"对照机"));
      await finish(page,isMobile);
    }
    await submit(page,isMobile);
    await result(page,"pass");
  }
  await expect.poll(()=>save(page)).toHaveLength(12);
  expect(errors).toEqual([]);
});

test("same end state, only one order survives a cut after its first step",async({page,isMobile})=>{
  const errors=captureErrors(page);
  await direct(page,3);
  await at(page,3);
  await next(page,isMobile);
  await expect(root(page).locator("[data-receipts]")).toHaveText("T1");
  await expect(root(page).locator('[data-log="3"]')).toHaveAttribute("data-log-state","volatile");
  await hit(isMobile,b(page,"此刻断电"));
  await view(page,"restart");
  await finish(page,isMobile);
  await disk(page,100,40);
  await hit(isMobile,b(page,"返回断电前"));
  await step(page,1);
  await finish(page,isMobile);
  await disk(page,100,40);
  await expect(root(page)).toHaveAttribute("data-prefix","3");
  await submit(page,isMobile);
  await result(page,"fail");
  await expect(root(page).locator('[data-goal="1"]')).toContainText("先报成功");
  await hit(isMobile,card(page,3));
  await next(page,isMobile);
  await expect(root(page)).toHaveAttribute("data-prefix","3");
  await expect(root(page).locator("[data-receipts]")).toHaveText("无");
  await hit(isMobile,b(page,"此刻断电"));
  await finish(page,isMobile);
  await disk(page,70,70);
  await hit(isMobile,b(page,"返回断电前"));
  await finish(page,isMobile);
  await disk(page,100,40);
  await expect(root(page).locator("[data-receipts]")).toHaveText("T1");
  await submit(page,isMobile);
  await result(page,"pass");
  expect(errors).toEqual([]);
});

test("two identical physical pages restore differently and the shorter audit fails",async({page,isMobile})=>{
  await direct(page,11);
  await at(page,11);
  await disk(page,80,40);
  await expect(root(page)).toHaveAttribute("data-prefix","6");
  await finish(page,isMobile);
  await disk(page,80,60);
  await hit(isMobile,b(page,"对照机"));
  await view(page,"compare");
  await disk(page,80,40);
  await expect(root(page)).toHaveAttribute("data-prefix","5");
  await finish(page,isMobile);
  await disk(page,70,70);
  await submit(page,isMobile);
  await result(page,"fail");
  await expect(root(page).locator("[data-outcome]")).toHaveCount(3);
  await expect(root(page).locator('[data-outcome="fail"]')).toHaveCount(1);
  await expect(root(page).locator('[data-goal="3"] strong')).toHaveText("× 2");
  await hit(isMobile,card(page,3));
  await finish(page,isMobile);
  await hit(isMobile,b(page,"对照机"));
  await finish(page,isMobile);
  await disk(page,70,70);
  await step(page,6);
  await submit(page,isMobile);
  await result(page,"pass");
});

test("finale preserves the seventh recovery step and volatile commit across refresh",async({page,isMobile},info)=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  const errors=captureErrors(page);
  await openGame(page,title);
  await chooseLevel(page,11);
  await at(page,12);
  await expect(root(page).locator('[data-log="10"]')).toHaveAttribute("data-log-state","volatile");
  await hit(isMobile,card(page,3));
  for(let i=0;i<7;i++)await next(page,isMobile);
  await disk(page,68,72);
  await hit(isMobile,b(page,"此刻再次断电"));
  await view(page,"restart");
  await next(page,isMobile);
  await page.reload();
  await openGame(page,title);
  await at(page,12);
  await view(page,"restart");
  await step(page,1);
  await expect(root(page).locator('[data-log="10"]')).toContainText("未落稳 · 断电丢失");
  await finish(page,isMobile);
  await disk(page,80,60);
  await hit(isMobile,b(page,"返回断电前"));
  await step(page,7);
  await disk(page,68,72);
  await finish(page,isMobile);
  await disk(page,80,60);
  await submit(page,isMobile);
  await result(page,"pass");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(isMobile)await page.screenshot({path:info.outputPath("vault-l12-360.png"),fullPage:true,animations:"disabled"});
  expect(errors).toEqual([]);
});
