// SPDX-License-Identifier: GPL-3.0-only
import {expect,test,type Locator,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const id="photo-booking-desk",title="摄影社预约台",key="playgarden."+id+".v1";
const root=(p:Page)=>p.locator(".photo-booking-desk");
const b=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const hit=(m:boolean,l:Locator)=>m?l.tap():l.press("Enter");
const desk=(p:Page,d:string)=>root(p).locator('[data-desk="'+d+'"]');
const action=(p:Page,a:string)=>root(p).locator('[data-action="'+a+'"]');
const at=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-level",String(k));
const result=(p:Page,v:string)=>expect(root(p)).toHaveAttribute("data-result",v);
const direct=(p:Page,k:number)=>p.goto("/?game="+id+"&level="+k);
const undo=(p:Page,m:boolean)=>hit(m,b(p,"撤销最近查询"));
const cost=(p:Page,k:number)=>expect(root(p)).toHaveAttribute("data-cost",String(k));
const save=(p:Page)=>p.evaluate(k=>(JSON.parse(localStorage.getItem(k)??"{}").completed?.["photo-booking-desk"]??[]) as number[],STORAGE_KEY);
const fixtures: [number,string[],string,number][] = [
  [13,["tripod"],"commit",2], [14,["camera"],"commit",2], [15,["tripod"],"abort",3], [16,["camera"],"abort",3], [17,["camera"],"abort",1], [18,["tripod"],"abort",1], [19,["camera"],"commit",2], [20,["tripod"],"commit",2],
  [21,["coordinator"],"commit",2], [22,["coordinator"],"commit",2], [23,["coordinator"],"abort",3], [24,["coordinator"],"abort",3], [25,["coordinator"],"abort",2], [26,["coordinator"],"abort",2], [27,["coordinator"],"abort",3], [28,["coordinator"],"abort",3],
  [29,[],"commit",0], [30,[],"commit",0], [31,[],"abort",0], [32,[],"abort",0], [33,[],"wait",0], [34,[],"wait",0], [35,[],"wait",0], [36,[],"wait",0],
  [37,["camera","tripod"],"commit",2], [38,["tripod","camera"],"commit",2], [39,["camera","tripod"],"abort",4], [40,["tripod","camera"],"abort",4], [41,["tripod","camera"],"abort",2], [42,["camera","tripod"],"abort",2], [43,["tripod","camera"],"commit",4], [44,["camera","tripod"],"commit",4],
  [45,["coordinator"],"commit",2], [46,["coordinator"],"commit",2], [47,["coordinator"],"abort",3], [48,["coordinator"],"abort",3], [49,["tripod","camera"],"abort",2], [50,["camera","tripod"],"abort",2], [51,["tripod","camera"],"commit",4], [52,["camera","tripod"],"commit",4],
  [53,[],"wait",0], [54,[],"wait",0], [55,[],"wait",0], [56,[],"wait",0], [57,[],"wait",0], [58,[],"wait",0], [59,[],"wait",0], [60,[],"wait",0],
  [61,["camera","coordinator"],"commit",3], [62,["tripod","coordinator"],"commit",3], [63,["camera","coordinator"],"abort",5], [64,["tripod","coordinator"],"abort",5], [65,["camera","coordinator"],"abort",3], [66,["tripod","coordinator"],"abort",3], [67,["camera","coordinator"],"abort",5], [68,["tripod","coordinator"],"abort",5],
  [69,["camera"],"abort",2], [70,["tripod"],"abort",2], [71,["camera"],"commit",3], [72,["tripod"],"commit",3], [73,["tripod","coordinator"],"commit",3], [74,["camera","coordinator"],"commit",3], [75,["tripod","coordinator"],"abort",5], [76,["camera","coordinator"],"abort",5],
  [77,["camera","coordinator"],"commit",2], [78,["tripod","coordinator"],"commit",2], [79,["camera","coordinator"],"abort",4], [80,["tripod","coordinator"],"abort",4], [81,["camera","tripod","coordinator"],"commit",4], [82,["tripod","camera","coordinator"],"commit",4], [83,["camera","tripod","coordinator"],"abort",7], [84,["tripod","camera","coordinator"],"abort",7],
  [85,["tripod","camera","coordinator"],"commit",4], [86,["camera","tripod","coordinator"],"commit",4], [87,["tripod","camera","coordinator"],"abort",7], [88,["camera","tripod","coordinator"],"abort",7], [89,[],"wait",0], [90,[],"wait",0], [91,[],"wait",0], [92,[],"wait",0],
  [93,[],"commit",0], [94,[],"commit",0], [95,[],"abort",0], [96,[],"abort",0], [97,[],"wait",0], [98,[],"wait",0], [99,[],"wait",0], [100,[],"wait",0],
];
for (let i=0;i<fixtures.length;i+=22){
  const chunk=fixtures.slice(i,i+22);
  test("solves levels "+chunk[0][0]+"–"+chunk.at(-1)![0],async({page,isMobile})=>{
    if(isMobile)await page.setViewportSize({width:360,height:820});
    const errors=captureErrors(page);
    await direct(page,chunk[0][0]);
    for(const [j,[k,route,a,c]] of chunk.entries()){
      if(j)await chooseLevel(page,k-1);
      await at(page,k);
      for(const sid of route){
        await expect(desk(page,sid)).toHaveAttribute("data-query-state","available");
        await hit(isMobile,desk(page,sid));
      }
      await cost(page,c);
      await hit(isMobile,action(page,a));
      await result(page,"pass");
    }
    await expect.poll(()=>save(page)).toEqual(expect.arrayContaining(chunk.map(x=>x[0]-1)));
    expect(errors).toEqual([]);
  });
}

test("launch routes and Level 12 draft survive the upgrade",async({page,isMobile})=>{
  await page.goto("/");
  await page.evaluate(k=>{
    localStorage.setItem(k+".selected","11");
    localStorage.setItem(k+".round.11",JSON.stringify(["camera"]));
  },key);
  await openGame(page,title);await at(page,12);await cost(page,1);
  await expect(root(page).locator('[data-source="camera"]')).toContainText("只有准备回执");
  await undo(page,isMobile);
  await hit(isMobile,action(page,"wait"));await result(page,"pass");
  await expect.poll(()=>save(page)).toContain(11);
  await hit(isMobile,b(page,"下一关"));await at(page,13);
  expect(await page.evaluate(k=>localStorage.getItem(k+".selected"),key)).toBe("12");
  await chooseLevel(page,8);await at(page,9);
  await hit(isMobile,desk(page,"tripod"));await cost(page,1);
  await hit(isMobile,action(page,"commit"));await result(page,"pass");
  await expect.poll(()=>save(page)).toContain(8);
});

test("index is restored, can be undone, and a forged reversed draft is discarded",async({page,isMobile})=>{
  const path="/?game="+id+"&level=37";
  await page.goto(path);await at(page,37);
  await expect(desk(page,"tripod")).toBeDisabled();
  await expect(desk(page,"tripod")).toContainText("先查相机库取索引");
  await hit(isMobile,desk(page,"camera"));
  await expect(root(page).locator('[data-index-for="tripod"]')).toContainText("三脚架库查询索引");
  await hit(isMobile,action(page,"wait"));await result(page,"fail");
  await expect(root(page).locator(".pb-result")).toContainText("预算内的路线");
  await page.reload();await at(page,37);await cost(page,1);
  await expect(desk(page,"tripod")).toBeEnabled();
  await undo(page,isMobile);await expect(desk(page,"tripod")).toBeDisabled();
  await page.evaluate(k=>localStorage.setItem(k+".round.36",JSON.stringify(["tripod","camera"])),key);
  await page.reload();await at(page,37);await cost(page,0);
  await expect(desk(page,"tripod")).toBeDisabled();
  await hit(isMobile,desk(page,"camera"));await hit(isMobile,desk(page,"tripod"));
  await hit(isMobile,action(page,"commit"));await result(page,"pass");await cost(page,2);
});

test("compare route cost, and use a local refusal only as an index",async({page,isMobile})=>{
  await direct(page,45);await at(page,45);
  await hit(isMobile,desk(page,"camera"));await hit(isMobile,desk(page,"tripod"));
  await hit(isMobile,action(page,"commit"));await result(page,"fail");
  await expect(root(page).locator(".pb-result")).toContainText("更省电");
  await undo(page,isMobile);await undo(page,isMobile);
  await hit(isMobile,desk(page,"coordinator"));await cost(page,2);
  await hit(isMobile,action(page,"commit"));await result(page,"pass");

  await direct(page,49);await at(page,49);
  await hit(isMobile,desk(page,"coordinator"));await cost(page,3);
  await hit(isMobile,action(page,"abort"));await result(page,"fail");
  await expect(root(page).locator(".pb-result")).toContainText("更省电");
  await undo(page,isMobile);
  await hit(isMobile,desk(page,"tripod"));await hit(isMobile,desk(page,"camera"));
  await hit(isMobile,action(page,"abort"));await result(page,"pass");await cost(page,2);

  await direct(page,65);await at(page,65);
  await expect(desk(page,"coordinator")).toBeDisabled();
  await hit(isMobile,desk(page,"camera"));
  await expect(root(page).locator('[data-source="camera"]')).toContainText("本地拒绝");
  await expect(root(page).locator('[data-source="camera"]')).toContainText("协调台日志查询索引");
  await hit(isMobile,action(page,"abort"));await result(page,"fail");
  await hit(isMobile,desk(page,"coordinator"));await cost(page,3);
  await expect(root(page).locator('[data-source="coordinator"]')).toContainText("正式决定");
  await hit(isMobile,action(page,"abort"));await result(page,"pass");
});

test("three ordered replies survive refresh and a swapped shift reverses the route",async({page,isMobile},info)=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  await direct(page,81);await at(page,81);
  await expect(desk(page,"tripod")).toBeDisabled();
  await expect(desk(page,"coordinator")).toBeDisabled();
  await hit(isMobile,desk(page,"camera"));await expect(desk(page,"tripod")).toBeEnabled();
  await hit(isMobile,desk(page,"tripod"));await cost(page,2);
  await page.reload();await at(page,81);await cost(page,2);
  await expect(root(page).locator("[data-index-for]")).toHaveCount(2);
  await expect(desk(page,"coordinator")).toBeEnabled();
  if(isMobile)await page.screenshot({path:info.outputPath("photo100-l81-360.png"),fullPage:true,animations:"disabled"});
  await hit(isMobile,desk(page,"coordinator"));await cost(page,4);
  await hit(isMobile,action(page,"commit"));await result(page,"pass");

  await direct(page,84);await at(page,84);
  await expect(desk(page,"camera")).toBeDisabled();
  await hit(isMobile,desk(page,"tripod"));await hit(isMobile,desk(page,"camera"));
  await hit(isMobile,desk(page,"coordinator"));await cost(page,7);
  await hit(isMobile,action(page,"abort"));await result(page,"pass");
});

test("two indexes fit but the final proof does not, and the same seat stays held",async({page,isMobile},info)=>{
  if(isMobile)await page.setViewportSize({width:360,height:820});
  const errors=captureErrors(page);
  await direct(page,100);await at(page,100);
  await expect(root(page).locator('[data-tx="137"]')).toContainText("旧单，不适用");
  await expect(root(page).locator('[data-tx="141"]')).toContainText("同意票");
  await hit(isMobile,desk(page,"camera"));await hit(isMobile,desk(page,"tripod"));await cost(page,4);
  await expect(root(page).locator("[data-left]")).toHaveText("3");
  await expect(desk(page,"coordinator")).toHaveAttribute("data-query-state","insufficient");
  await expect(desk(page,"coordinator")).toBeDisabled();
  await hit(isMobile,action(page,"commit"));await result(page,"fail");
  await hit(isMobile,action(page,"abort"));await result(page,"fail");
  await expect(root(page).locator('[data-world="commit"]')).toHaveCount(1);
  await expect(root(page).locator('[data-world="abort"]')).toHaveCount(1);
  await expect(root(page).locator(".pb-compare")).toContainText("还差一格");
  if(isMobile)await page.screenshot({path:info.outputPath("photo100-l100-360.png"),fullPage:true,animations:"disabled"});
  await hit(isMobile,action(page,"wait"));await result(page,"fail");
  await undo(page,isMobile);await undo(page,isMobile);await cost(page,0);
  await hit(isMobile,action(page,"wait"));await result(page,"pass");
  await expect(root(page)).toHaveAttribute("data-seat","保留占位");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
