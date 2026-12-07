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

const expandedWinners=[3,2,1,2,4,4,4,2,3,1,2,1,3,4,1,4,1,3,3,2,1,4,2,2,4,2,3,3,1,1,2,4,4,4,3,4,2,3,1,3,1,4,4,2,1,1,2,3,1,4,2,3,3,1,4,4,3,1,1,2,4,3,3,1,1,4,3,3,4,2,3,2,2,3,2,3,2,4,3,3,3,4,1,1,1,2,1,3];
for(let group=0;group<4;group++){
  const start=13+22*group;
  test("expanded winning cards "+start+"–"+(start+21)+" save progress",async({page,isMobile})=>{
    await narrow(page,isMobile);const errors=captureErrors(page);await direct(page,start);
    for(let i=0;i<22;i++){
      const level=start+i;
      if(i)await chooseLevel(page,level-1);
      await at(page,level);await submit(page,isMobile,expandedWinners[level-13],"pass");
    }
    const saved=()=>page.evaluate(([k,s])=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.[s]??[]) as number[],[STORAGE_KEY,slug]);
    await expect.poll(saved).toEqual(Array.from({length:22},(_,i)=>start+i-1));expect(errors).toEqual([]);
  });
}

test("old Level 12 draft opens and advances to Level 13 in original save",async({page,isMobile})=>{
  await narrow(page,isMobile);
  await page.addInitScript(({k,s})=>{
    if(sessionStorage.getItem("gray-seeded"))return;
    sessionStorage.setItem("gray-seeded","1");
    const root="playgarden."+s+".v1";
    localStorage.setItem(root+".selected","11");localStorage.setItem(root+".round.11","3");
    localStorage.setItem(k,JSON.stringify({version:2,favorites:[s],completed:{[s]:Array.from({length:11},(_,i)=>i)},muted:false,lastPlayed:s}));
  },{k:STORAGE_KEY,s:slug});
  await openGame(page,title);await at(page,12);
  await expect(card(page,4)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,btn(page,"提交校验"));await result(page,"pass");
  await expect(root(page).locator("[data-evidence]")).toHaveAttribute("data-evidence","ABC");
  await hit(isMobile,page.getByRole("button",{name:"下一关",exact:true}));await at(page,13);
  await expect.poll(()=>page.evaluate(s=>localStorage.getItem("playgarden."+s+".v1.selected"),slug)).toBe("12");
  await openGame(page,title);await at(page,13);
  await hit(isMobile,page.getByRole("button",{name:"提示",exact:true}));
  await expect(root(page).locator("[role=status]")).toContainText("每个读头只取自己那一位");
  await submit(page,isMobile,3,"pass");
  await expect(root(page).locator("[data-read]")).toContainText("拼出 010");
  await direct(page,31);await submit(page,isMobile,3,"pass");
  await expect(root(page).locator("[data-wrap]")).toContainText("对应第 0、1、2、3 格");
});

test("duplicate words, multi-bit edge and wrong mapped display each fail disk inspection",async({page,isMobile})=>{
  await narrow(page,isMobile);await direct(page,53);
  await submit(page,isMobile,2,"fail");await expect(root(page).locator("[data-duplicate]")).toContainText("111");
  await expect(root(page).locator("[data-map=true]")).toBeVisible();
  await expect(root(page).locator("[data-flips='1']")).toHaveCount(4);
  await submit(page,isMobile,3,"fail");await expect(root(page).locator("[data-flips='2']")).toHaveCount(2);
  await expect(root(page).locator("[data-map=true]")).toBeVisible();
  await submit(page,isMobile,4,"fail");await expect(root(page).locator("[data-map=false]")).toContainText("显示第 3 格");
  await expect(root(page).locator("[data-flips='1']")).toHaveCount(4);
  await submit(page,isMobile,1,"pass");await expect(root(page).locator("[data-map=true]")).toContainText("显示第 0 格");
});

test("identical trace output cannot replace exact reader placements",async({page,isMobile})=>{
  await narrow(page,isMobile);await direct(page,77);
  for(const c of [2,3,4]){
    await submit(page,isMobile,c,"fail");
    await expect(root(page).locator("[data-heads=false]")).toBeVisible();
    await expect(root(page).locator("[data-trace]")).toContainText("000");
  }
  await submit(page,isMobile,1,"pass");await expect(root(page).locator("[data-tick='1']")).toContainText("读头 5 / 4 / 3 格");
  await direct(page,82);await submit(page,isMobile,2,"pass");
  await expect(root(page).locator("[data-tick='1']")).toContainText("读头 4 / 5 / 6 / 7 格");
  await expect(root(page).locator("[data-heads=true]")).toHaveText("读头位置均符合试验要求。");
  await noOverflow(page);
});

test("restoring earlier samples narrows three histories to two to one",async({page,isMobile},info)=>{
  await narrow(page,isMobile);
  for(const [n,c,f,count,observed] of [[83,3,"ABC",1,"011"],[89,2,"AC",2,"010 → 011"],[95,1,"A",3,"110 → 010 → 011"],[100,3,"D",3,"1111 → 1110 → 1010"]] as const){
    await direct(page,n);
    await expect(root(page).locator("[data-observed]")).toContainText(observed);
    await expect(root(page).locator("[data-sample]")).toHaveCount(0);
    await submit(page,isMobile,c===1?2:1,"fail");
    await expect(root(page).locator("[data-match=true]")).toHaveCount(f.length);
    await submit(page,isMobile,c,"pass");
    await expect(root(page).locator("[data-evidence]")).toHaveAttribute("data-evidence",f);
    await expect(root(page).locator("[data-evidence]")).toContainText(count===1?"只有一拍":"这次有 "+count+" 拍");
    await noOverflow(page);
    if(isMobile&&[89,95,100].includes(n))await page.screenshot({path:info.outputPath("gray-l"+n+"-360.png"),fullPage:true,animations:"disabled"});
  }
});
