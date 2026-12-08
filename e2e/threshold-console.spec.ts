// SPDX-License-Identifier: GPL-3.0-only
import {expect,test,type Locator,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const slug="threshold-console",title="双门槛控制台";
const root=(p:Page)=>p.locator(".threshold-console");
const card=(p:Page,c:number)=>root(p).locator('[data-card="'+c+'"]');
const btn=(p:Page,n:string)=>root(p).getByRole("button",{name:n,exact:true});
const beat=(p:Page,b:number)=>root(p).locator('[data-beat="'+b+'"]');
const audit=(p:Page,i:number)=>root(p).locator('[data-audit-log="'+i+'"]');
const hit=(m:boolean,l:Locator)=>m?l.tap():l.press("Enter");
const at=(p:Page,i:number)=>expect(root(p)).toHaveAttribute("data-level",String(i));
const result=(p:Page,r:string)=>expect(root(p)).toHaveAttribute("data-result",r);
const direct=async(p:Page,i:number)=>{await p.goto("/?game="+slug+"&level="+i);await at(p,i);};
const narrow=async(p:Page,m:boolean)=>{if(m)await p.setViewportSize({width:360,height:820});};
const noOverflow=async(p:Page)=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
async function submit(p:Page,m:boolean,c:number,r:string){await hit(m,card(p,c));await hit(m,btn(p,"提交核对"));await result(p,r);}

test("all twelve winning cards work and persist across a reload",async({page,isMobile})=>{
  await narrow(page,isMobile);const errors=captureErrors(page);await openGame(page,title);
  for(const [i,win] of [2,3,4,1,2,4,1,3,4,1,1,4].entries()){
    if(i===11)await hit(isMobile,page.getByRole("button",{name:"下一关",exact:true}));
    else if(i)await chooseLevel(page,i);
    await at(page,i+1);await submit(page,isMobile,win,"pass");
  }
  const complete=()=>page.evaluate(([k,s])=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.[s]??[]) as number[],[STORAGE_KEY,slug]);
  await expect.poll(complete).toEqual(Array.from({length:12},(_,i)=>i));
  await page.reload();await expect.poll(complete).toHaveLength(12);expect(errors).toEqual([]);
});

test("same 6.0 has opposite states on the two visits with inclusive exit",async({page,isMobile},info)=>{
  await narrow(page,isMobile);const errors=captureErrors(page);await direct(page,2);
  await expect(root(page).locator("[data-limit=on]")).toContainText("≤ 5.0");
  await expect(root(page).locator("[data-limit=off]")).toContainText("≥ 7.0");
  if(!isMobile){await card(page,1).focus();await expect(card(page,1)).toBeFocused();}
  await hit(isMobile,card(page,1));await page.reload();await at(page,2);
  await expect(card(page,1)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,btn(page,"提交核对"));await result(page,"fail");
  await hit(isMobile,btn(page,"撤销选择"));await expect(btn(page,"提交核对")).toBeDisabled();
  await hit(isMobile,card(page,3));await hit(isMobile,btn(page,"从头回放"));
  for(let i=2;i<=7;i++){
    await hit(isMobile,btn(page,"下一拍"));
    if(i>=5)await expect(root(page).locator(".tc-display")).toHaveAttribute("data-signal",i===5?"1":"0");
  }
  await hit(isMobile,btn(page,"上一拍"));await expect(root(page).locator("[data-cursor]")).toHaveAttribute("data-cursor","6");
  await hit(isMobile,btn(page,"提交核对"));await result(page,"pass");
  await expect(beat(page,5)).toHaveAttribute("data-read","6.0");await expect(beat(page,5)).toHaveText(/实：显示/);
  await expect(beat(page,6)).toHaveAttribute("data-read","7.0");await expect(beat(page,6)).toHaveText(/实：隐藏/);
  await expect(beat(page,7)).toHaveAttribute("data-read","6.0");await expect(beat(page,7)).toHaveText(/实：隐藏/);
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("threshold-l2-360.png"),fullPage:true,animations:"disabled"});
  expect(errors).toEqual([]);
});

test("exact comparator thresholds, counter resets and recovered reading",async({page,isMobile})=>{
  await narrow(page,isMobile);await direct(page,4);await submit(page,isMobile,1,"pass");
  await expect(beat(page,2)).toHaveAttribute("data-actual","1");await expect(beat(page,3)).toHaveAttribute("data-actual","0");
  await direct(page,7);await hit(isMobile,card(page,1));await hit(isMobile,btn(page,"从头回放"));
  await hit(isMobile,btn(page,"下一拍"));await expect(root(page).locator("[data-cursor]")).toContainText("连续 1 / 2 拍");
  await hit(isMobile,btn(page,"下一拍"));await expect(root(page).locator("[data-cursor]")).toContainText("连续计数清零");
  await hit(isMobile,btn(page,"提交核对"));await result(page,"pass");
  await expect(beat(page,6)).toHaveAttribute("data-actual","0");await expect(beat(page,7)).toHaveAttribute("data-actual","1");
  await direct(page,9);await expect(beat(page,1)).toHaveAttribute("data-read","missing");
  await submit(page,isMobile,3,"fail");await expect(beat(page,1)).toHaveAttribute("data-read","27.9");await expect(beat(page,1)).toHaveAttribute("data-conflict","true");
  await submit(page,isMobile,4,"pass");await expect(beat(page,1)).toHaveAttribute("data-read","28.0");
  await expect(beat(page,1)).toHaveAttribute("data-actual","1");
});

test("sparse final logs separate controllers with equal ending states",async({page,isMobile},info)=>{
  await narrow(page,isMobile);await direct(page,11);await submit(page,isMobile,2,"fail");
  await expect(audit(page,1)).toHaveAttribute("data-ok","true");await expect(audit(page,2)).toHaveAttribute("data-ok","false");
  await submit(page,isMobile,3,"fail");await expect(audit(page,1)).toHaveAttribute("data-ok","false");await expect(audit(page,2)).toHaveAttribute("data-ok","true");
  await submit(page,isMobile,1,"pass");
  await direct(page,12);
  const misses=[[0,0,5],[2,0,0],[0,3,0],[0,0,0]];
  for(const [i,perLog] of misses.entries()){
    await submit(page,isMobile,i+1,i===3?"pass":"fail");
    for(const [j,point] of perLog.entries()){
      await expect(audit(page,j+1)).toHaveAttribute("data-first",String(point));
      await expect(audit(page,j+1)).toHaveAttribute("data-last",["1","1","0"][j]);
      if(point){
        await hit(isMobile,root(page).locator('[data-log="'+(j+1)+'"]'));
        await expect(root(page).locator("[data-conflict=true]")).toHaveCount(1);
        await expect(beat(page,point)).toHaveAttribute("data-conflict","true");
      }
    }
  }
  await hit(isMobile,root(page).locator('[data-log="3"]'));
  await expect(beat(page,2)).toContainText("记：未记");
  await expect(beat(page,4)).toContainText("记：未记");
  await expect(root(page).locator("[data-conflict=true]")).toHaveCount(0);
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("threshold-l12-360.png"),fullPage:true,animations:"disabled"});
});

const expansionWinners = "DBACACAADBDDBDACDDDAADCBAAABABCBCBCDDDCBAADAAADDBADDBCABCCADBDBAADBACACBAABDABCBBCBBDBBD";
for(let start=13;start<=100;start+=22){
  test(`winning cards from ${start} to ${start+21} are playable and saved`,async({page,isMobile})=>{
    await narrow(page,isMobile);const errors=captureErrors(page);await direct(page,start);
    const levels=Array.from({length:22},(_,i)=>start+i);
    for(const id of levels){
      await at(page,id);
      await submit(page,isMobile,expansionWinners.charCodeAt(id-13)-64,"pass");
      if(id<start+21)await hit(isMobile,page.getByRole("button",{name:"下一关",exact:true}));
    }
    await expect.poll(()=>page.evaluate(([k,s])=>JSON.parse(localStorage.getItem(k)??"{}").completed?.[s],[STORAGE_KEY,slug])).toEqual(levels.map(i=>i-1));
    expect(errors).toEqual([]);
  });
}

test("an existing Level 12 draft and cleared levels survive; Next opens Level 13",async({page,isMobile})=>{
  await narrow(page,isMobile);
  await page.addInitScript(([key,id])=>{
    if(!localStorage.getItem("seeded-threshold")) {
      localStorage.setItem(key,JSON.stringify({version:2,completed:{[id]:[0,1,2,3,4,5,6,7,8,9,10]}}));
      localStorage.setItem("playgarden.threshold-console.v1.round.12","3");
      localStorage.setItem("seeded-threshold","1");
    }
  },[STORAGE_KEY,slug]);
  await direct(page,12);
  await expect(card(page,4)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,btn(page,"提交核对"));await result(page,"pass");
  await hit(isMobile,page.getByRole("button",{name:"下一关",exact:true}));
  await at(page,13);await result(page,"pending");
  await expect.poll(()=>page.evaluate(([k,s])=>JSON.parse(localStorage.getItem(k)??"{}").completed?.[s],[STORAGE_KEY,slug])).toEqual(Array.from({length:12},(_,i)=>i));
});

test("three-sample switching and a missing first sample explain their wrong answers",async({page,isMobile},info)=>{
  await narrow(page,isMobile);
  await direct(page,30);
  await submit(page,isMobile,4,"pass");
  await expect(beat(page,3)).toHaveAttribute("data-actual","1");
  await expect(beat(page,5)).toHaveAttribute("data-actual","0");
  await expect(beat(page,8)).toHaveAttribute("data-actual","0");
  await expect(beat(page,9)).toHaveAttribute("data-actual","1");
  await direct(page,31);await expect(beat(page,1)).toHaveAttribute("data-read","missing");
  await submit(page,isMobile,3,"fail");await expect(beat(page,1)).toHaveAttribute("data-read","6.3");
  await expect(beat(page,2)).toHaveAttribute("data-conflict","true");
  await submit(page,isMobile,4,"pass");await expect(beat(page,1)).toHaveAttribute("data-read","6.2");
  await expect(beat(page,2)).toHaveAttribute("data-actual","1");

  await direct(page,47);
  for(const [c,first,second] of [[1,"false","false"],[2,"true","false"],[4,"false","true"]]){
    await submit(page,isMobile,Number(c),"fail");
    await expect(audit(page,1)).toHaveAttribute("data-ok",String(first));
    await expect(audit(page,2)).toHaveAttribute("data-ok",String(second));
  }
  await submit(page,isMobile,3,"pass");
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("threshold-l47-360.png"),fullPage:true,animations:"disabled"});
});

test("Level 100 distinguishes one conflict per wrong card despite identical endings",async({page,isMobile},info)=>{
  await narrow(page,isMobile);await direct(page,100);
  for(const [i,misses] of [[0,0,5],[0,1,0],[6,0,0],[0,0,0]].entries()){
    await submit(page,isMobile,i+1,i===3?"pass":"fail");
    for(const [j,miss] of misses.entries()){
      await expect(audit(page,j+1)).toHaveAttribute("data-first",String(miss));
      await expect(audit(page,j+1)).toHaveAttribute("data-last",["0","1","1"][j]);
      if(miss){
        await hit(isMobile,root(page).locator('[data-log="'+(j+1)+'"]'));
        await expect(beat(page,miss)).toHaveAttribute("data-conflict","true");
      }
    }
  }
  await hit(isMobile,root(page).locator('[data-log="2"]'));
  await hit(isMobile,btn(page,"从头回放"));
  await expect(beat(page,1)).toHaveAttribute("data-read","28.5");
  await expect(root(page).locator(".tc-display")).toHaveAttribute("data-signal","0");
  await expect(root(page).locator("[data-cursor]")).toContainText("连续 1 / 2 拍");
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("threshold-l100-360.png"),fullPage:true,animations:"disabled"});
});

test("the longest log stays in view on narrow phones",async({page,isMobile},info)=>{
  await narrow(page,isMobile);await direct(page,79);
  await submit(page,isMobile,expansionWinners.charCodeAt(79-13)-64,"pass");
  await expect(root(page).locator("[data-beat]")).toHaveCount(19);
  await expect(beat(page,19)).toBeVisible();
  await noOverflow(page);
  if(isMobile)await page.screenshot({path:info.outputPath("threshold-l79-360.png"),fullPage:true,animations:"disabled"});
});
