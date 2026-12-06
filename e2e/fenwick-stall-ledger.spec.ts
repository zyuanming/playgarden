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

const expansionWinners=[3,1,4,2,1,4,2,3,4,2,3,1,2,3,1,4,3,1,4,2,1,4,2,3,4,2,3,1,2,3,1,4,3,1,4,2,1,4,2,3,4,2,3,1,2,3,1,4,3,1,4,2,1,4,2,3,4,2,3,1,2,3,1,4,3,1,4,2,1,4,2,3,4,2,3,1,2,3,1,4,3,1,4,2,1,4,2,3];
for(let group=0;group<4;group++){
  const start=13+22*group;
  test("expansion winning plans "+start+"–"+(start+21)+" save progress on keyboard or touch",async({page,isMobile})=>{
    await mobile(page,isMobile);const errors=captureErrors(page);await direct(page,start);
    for(let idx=0;idx<22;idx++){
      const level=start+idx;
      if(idx)await chooseLevel(page,level-1);
      await at(page,level);await audit(page,isMobile,expansionWinners[level-13],"pass");
    }
    const completed=()=>page.evaluate(([k,s])=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.[s]??[]) as number[],[STORAGE_KEY,slug]);
    await expect.poll(completed).toEqual(Array.from({length:22},(_,i)=>start+i-1));
    expect(errors).toEqual([]);
  });
}
const total=(page:Page,n:number)=>expect(root(page).locator("[data-total]")).toHaveAttribute("data-total",String(n));
const write=(page:Page,i:number,s:string)=>expect(root(page).locator("[data-write='"+i+"']")).toHaveAttribute("data-audit",s);

test("released Level 12 draft resumes; Next leads to first expansion and updates the old resume key",async({page,isMobile})=>{
  await mobile(page,isMobile);
  await page.addInitScript(({k,s})=>{
    if(sessionStorage.getItem("exp-seeded"))return;
    sessionStorage.setItem("exp-seeded","1");
    const save="playgarden."+s+".v1";
    localStorage.setItem(save+".selected","11");localStorage.setItem(save+".round.12","3");
    localStorage.setItem(k,JSON.stringify({version:2,favorites:[s],completed:{[s]:Array.from({length:11},(_,i)=>i)},muted:false,lastPlayed:s}));
  },{k:STORAGE_KEY,s:slug});
  await openGame(page,title);await at(page,12);
  await expect(card(page,4)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,button(page,"提交审计"));await result(page,"pass");
  await hit(isMobile,page.getByRole("button",{name:"下一关",exact:true}));await at(page,13);
  await expect.poll(()=>page.evaluate(s=>localStorage.getItem("playgarden."+s+".v1.selected"),slug)).toBe("12");
  await openGame(page,title);await at(page,13);
  await expect(card(page,3)).toHaveAttribute("aria-pressed","false");
  for(const [c,stall,status] of [[1,5,"重复"],[2,11,"漏算"],[4,13,"多算"]] as const){
    await audit(page,isMobile,c,"fail");await total(page,35);
    await expect(root(page).locator("[data-cover-stall='"+stall+"']")).toHaveAttribute("data-cover",status);
  }
  await audit(page,isMobile,3,"pass");await total(page,35);
});

test("Level 35 shows the missing movement in the shared cell even though every plan reports 80",async({page,isMobile},info)=>{
  await mobile(page,isMobile);await direct(page,35);await audit(page,isMobile,1,"fail");await total(page,80);
  await write(page,1,"bad");await write(page,2,"bad");
  await hit(isMobile,root(page).getByText("回放每次写账",{exact:true}));
  const cell=root(page).locator("[data-write-cell='10']");
  await expect(cell).toHaveAttribute("data-mismatch","true");
  await expect(cell.locator("[data-actual]")).toHaveText("方案：10 → 10 → 10");
  await expect(cell.locator("[data-expected]")).toHaveText("应为：10 → 9 → 10");
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("stall-l35-360.png"),fullPage:true,animations:"disabled"});
  for(const c of [3,4]){await audit(page,isMobile,c,"fail");await total(page,80);}
  await audit(page,isMobile,2,"pass");await total(page,80);await expect(cell).toHaveAttribute("data-mismatch","false");
});

test("Levels 57–58 grade both receipts even if shared omissions or repeats cancel",async({page,isMobile})=>{
  await mobile(page,isMobile);
  for(const [level,answer,net,wrong,correct] of [[57,2,13,"13 − 0","26 − 13"],[58,3,17,"58 − 41","57 − 40"]] as const){
    await direct(page,level);await audit(page,isMobile,1,"fail");
    await total(page,net);await expect(root(page).locator("[data-total]")).toContainText(wrong);
    for(const attr of ["data-read","data-subtract"])await expect(root(page).locator("["+attr+"]")).toHaveAttribute("data-audit","bad");
    await audit(page,isMobile,answer,"pass");await total(page,net);
    await expect(root(page).locator("[data-total]")).toContainText(correct);
  }
});

test("new ticket boundary and finale separate bad receipts, missing writes and empty spans",async({page,isMobile},info)=>{
  await mobile(page,isMobile);
  await direct(page,79);await audit(page,isMobile,1,"fail");await total(page,30);await write(page,1,"ok");
  await hit(isMobile,root(page).getByText("看票号区间和跳过的账本格",{exact:true}));
  await expect(root(page).locator("[data-ticket-stall='13']")).toContainText("[46, 46) 空");
  await audit(page,isMobile,2,"fail");await total(page,30);
  await expect(root(page).locator("[data-ticket]")).toContainText("不能用这份账本");
  await audit(page,isMobile,4,"pass");
  await direct(page,100);await audit(page,isMobile,1,"fail");await total(page,7);
  await expect(root(page).locator("[data-audit=bad]")).toHaveCount(1);
  await audit(page,isMobile,2,"fail");await total(page,7);await write(page,1,"bad");await write(page,2,"bad");
  await expect(root(page).getByText("看票号区间和跳过的账本格",{exact:true})).toHaveCount(0);
  await audit(page,isMobile,4,"fail");await total(page,7);
  await expect(root(page).locator("[data-total]")).toContainText("10 − 3 ＝ 7");
  await expect(root(page).locator("[data-audit=bad]")).toHaveCount(2);
  await audit(page,isMobile,3,"pass");await total(page,7);
  await expect(root(page).locator("[data-total]")).toContainText("24 − 17 ＝ 7");
  await expect(root(page).locator("[data-ticket]")).toContainText("归第 15 摊");
  const disclosure=root(page).getByText("看票号区间和跳过的账本格",{exact:true});
  if(!await root(page).locator("[data-ticket-stall='15']").isVisible())await hit(isMobile,disclosure);
  await expect(root(page).locator("[data-ticket-stall='15']")).toContainText("[24, 29)");
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("stall-l100-360.png"),fullPage:true,animations:"disabled"});
});
