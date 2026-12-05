// SPDX-License-Identifier: GPL-3.0-only
import {expect,test,type Locator,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const id="wal-gem-vault",title="宝石仓库",key="playgarden."+id+".v1";
const root=(p:Page)=>p.locator(".wal-gem-vault");
const b=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const hit=(m:boolean,l:Locator)=>m?l.tap():l.press("Enter");
const card=(p:Page,k:number)=>root(p).locator('[data-card-option="'+k+'"]');
const at=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-level",String(k));
const view=(p:Page,v:string)=>expect(root(p)).toHaveAttribute("data-view",v);
const step=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-step",String(k));
const result=(p:Page,v:string)=>expect(root(p)).toHaveAttribute("data-result",v);
const direct=(p:Page,k:number)=>p.goto("/?game="+id+"&level="+k);
const disk=(p:Page,a:number,c:number)=>expect(root(p).locator("[data-disk]")).toHaveText([String(a),String(c)]);
const finish=async(p:Page,m:boolean)=>{const end=b(p,"跑到末尾");if(await end.isEnabled())await hit(m,end);};
const submit=(p:Page,m:boolean)=>hit(m,b(p,"验收工单"));
const forward=async(p:Page,m:boolean,n:number)=>{for(let i=0;i<n;i++)await hit(m,b(p,"下一步"));};
const fail=(p:Page)=>root(p).locator('[data-outcome="fail"]');
const save=(p:Page)=>p.evaluate(k=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.["wal-gem-vault"]??[]) as number[],STORAGE_KEY);

// One validated choice per board, with the specified second cut and comparison when required.
const pass=[
  [13,2,0,0], [14,1,0,0], [15,4,0,0], [16,3,0,0], [17,1,0,0], [18,4,0,0], [19,3,0,0], [20,2,0,0],
  [21,4,0,0], [22,3,0,0], [23,2,0,0], [24,1,0,0], [25,2,0,0], [26,1,0,0], [27,4,0,0], [28,3,0,0],
  [29,1,0,0], [30,4,0,0], [31,3,0,0], [32,2,0,0], [33,4,0,0], [34,3,0,0], [35,2,0,0], [36,1,0,0],
  [37,3,0,0], [38,2,0,0], [39,1,0,0], [40,4,0,0], [41,3,0,0], [42,2,0,0], [43,1,0,0], [44,4,0,0],
  [45,2,0,0], [46,1,0,0], [47,4,0,0], [48,3,0,0], [49,1,0,0], [50,4,0,0], [51,3,0,0], [52,2,0,0],
  [53,1,0,0], [54,4,0,0], [55,3,0,0], [56,2,0,0], [57,2,0,0], [58,1,0,0], [59,4,0,0], [60,3,0,0],
  [61,2,0,0], [62,1,0,0], [63,4,0,0], [64,3,0,0], [65,3,0,0], [66,2,0,0], [67,1,0,0], [68,4,0,0],
  [69,1,0,0], [70,4,0,0], [71,3,0,0], [72,2,0,0], [73,2,4,0], [74,1,4,0], [75,4,4,0], [76,3,4,0],
  [77,2,0,1], [78,1,0,1], [79,4,0,1], [80,3,0,1], [81,1,0,1], [82,4,0,1], [83,3,0,1], [84,2,0,1],
  [85,1,0,1], [86,4,0,1], [87,3,0,1], [88,2,0,1], [89,1,8,0], [90,4,8,0], [91,3,8,0], [92,2,8,0],
  [93,2,7,0], [94,1,7,0], [95,4,7,0], [96,3,7,0], [97,2,9,0], [98,1,9,0], [99,4,9,0], [100,3,9,0],
];
for(let i=0;i<pass.length;i+=22){
  const chunk=pass.slice(i,i+22);
  test("completes levels "+chunk[0][0]+"–"+chunk.at(-1)![0],async({page,isMobile})=>{
    if(isMobile)await page.setViewportSize({width:360,height:820});
    const errors=captureErrors(page);
    await direct(page,chunk[0][0]);
    for(const [j,[level,k,cut,compare]] of chunk.entries()){
      if(j)await chooseLevel(page,level-1);
      await at(page,level);
      await hit(isMobile,card(page,k));
      if(cut){
        await forward(page,isMobile,cut);
        await hit(isMobile,b(page,"此刻再次断电"));
        await view(page,"restart");
        await finish(page,isMobile);
        await hit(isMobile,b(page,"返回断电前"));
      }
      await finish(page,isMobile);
      if(compare){
        await hit(isMobile,b(page,"对照机"));
        await finish(page,isMobile);
      }
      await submit(page,isMobile);
      await result(page,"pass");
      await expect(fail(page)).toHaveCount(0);
    }
    await expect.poll(()=>save(page)).toEqual(expect.arrayContaining(chunk.map(x=>x[0]-1)));
    expect(errors).toEqual([]);
  });
}

test("restore launch Level 12 after its second cut, and enter Level 13",async({page,isMobile})=>{
  await page.goto("/");
  await page.evaluate(k=>{
    localStorage.setItem(k+".selected","11");
    localStorage.setItem(k+".round.11",JSON.stringify({card:2,main:7,compare:0,restart:1,cut:7,view:"restart"}));
  },key);
  await openGame(page,title);
  await at(page,12);await view(page,"restart");await step(page,1);
  await expect(root(page).locator('[data-log="10"]')).toContainText("未落稳");
  await finish(page,isMobile);await disk(page,80,60);
  await hit(isMobile,b(page,"返回断电前"));await disk(page,68,72);
  await finish(page,isMobile);await submit(page,isMobile);await result(page,"pass");
  await hit(isMobile,b(page,"下一关"));await at(page,13);
  expect(await page.evaluate(k=>localStorage.getItem(k+".selected"),key)).toBe("12");
  await chooseLevel(page,13);
  await at(page,14);await disk(page,64,91);
  await expect(root(page).locator('[data-log="1"]')).toContainText("B 91 → 69");
  await hit(isMobile,b(page,"提示"));
  await expect(root(page).locator(".wg-notice")).toContainText("先同步 #1，再写 B");
});

test("later saving cannot erase an early promise, including the third receipt",async({page,isMobile})=>{
  await direct(page,24);await at(page,24);
  await hit(isMobile,card(page,4));await forward(page,isMobile,1);
  await hit(isMobile,b(page,"此刻断电"));await finish(page,isMobile);await disk(page,78,108);
  await hit(isMobile,b(page,"返回断电前"));await finish(page,isMobile);
  await disk(page,78,108);await submit(page,isMobile);await result(page,"fail");
  await expect(fail(page)).toHaveCount(1);
  await expect(fail(page)).toContainText("先报成功");
  await hit(isMobile,card(page,1));await forward(page,isMobile,1);
  await hit(isMobile,b(page,"此刻断电"));await finish(page,isMobile);await disk(page,105,81);
  await hit(isMobile,b(page,"返回断电前"));await finish(page,isMobile);
  await disk(page,78,108);await submit(page,isMobile);await result(page,"pass");

  await direct(page,56);await at(page,56);
  await forward(page,isMobile,4);
  await expect(root(page).locator("[data-receipts]")).toHaveText("T1 / T3");
  await hit(isMobile,b(page,"此刻断电"));await finish(page,isMobile);await disk(page,89,97);
  await hit(isMobile,b(page,"返回断电前"));await finish(page,isMobile);
  await disk(page,85,101);await submit(page,isMobile);await result(page,"fail");
  await expect(fail(page)).toHaveCount(1);
  await expect(fail(page)).toContainText("先报成功");
  await hit(isMobile,card(page,3));await finish(page,isMobile);
  await submit(page,isMobile);await result(page,"fail");
  await expect(fail(page)).toHaveCount(1);
  await expect(fail(page)).toContainText("T1 / T2 / T3");
});

test("same disk, two balances, and the two independent audit failures",async({page,isMobile},info)=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  await direct(page,88);await at(page,88);
  for(const [k,other,n,res] of [[1,89,4,"fail"],[3,83,10,"fail"],[2,89,10,"pass"]] as const){
    await hit(isMobile,card(page,k));await disk(page,85,101);
    await expect(root(page)).toHaveAttribute("data-prefix","10");
    await finish(page,isMobile);await disk(page,85,101);
    await hit(isMobile,b(page,"对照机"));await disk(page,85,101);
    await expect(root(page)).toHaveAttribute("data-prefix","9");
    await expect(root(page).locator('[data-log="10"]')).toHaveAttribute("data-log-state","volatile");
    await finish(page,isMobile);await step(page,n);await disk(page,other,97);
    await submit(page,isMobile);await result(page,res);
    if(res==="fail"){
      await expect(fail(page)).toHaveCount(1);
      await expect(fail(page)).toContainText(k===1?"对照机恢复写页次数":"对照机恢复余额");
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(isMobile)await page.screenshot({path:info.outputPath("vault100-l88-360.png"),fullPage:true,animations:"disabled"});
});

test("interrupt undo at write nine and resume the second recovery after refresh",async({page,isMobile},info)=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  const errors=captureErrors(page);
  await direct(page,100);await at(page,100);
  await hit(isMobile,card(page,4));await finish(page,isMobile);
  await step(page,4);await disk(page,89,97);
  await submit(page,isMobile);await result(page,"fail");
  await expect(fail(page)).toHaveCount(2);
  await hit(isMobile,card(page,3));await disk(page,85,101);
  await forward(page,isMobile,9);await disk(page,83,97);
  await hit(isMobile,b(page,"此刻再次断电"));await view(page,"restart");
  await page.reload();await at(page,100);await view(page,"restart");await step(page,0);
  await disk(page,83,97);
  await expect(root(page).locator('[data-log="10"]')).toContainText("未落稳 · 断电丢失");
  if(isMobile)await page.screenshot({path:info.outputPath("vault100-l100-360.png"),fullPage:true,animations:"disabled"});
  await finish(page,isMobile);await disk(page,89,97);
  await hit(isMobile,b(page,"返回断电前"));await step(page,9);await disk(page,83,97);
  await finish(page,isMobile);await submit(page,isMobile);await result(page,"pass");
  await expect.poll(()=>save(page)).toContain(99);
  expect(errors).toEqual([]);
});
