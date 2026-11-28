import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="校准钟楼", labels=["甲","乙","丙","丁"];
const root=(p:Page)=>p.locator(".clock-calibration");
const status=(p:Page)=>p.locator(".cc-status");
const dial=(p:Page,i:number)=>root(p).locator('[data-dial="'+i+'"]');
const value=(p:Page)=>root(p).getByLabel("经过时间",{exact:true});
const button=(p:Page,name:string)=>root(p).getByRole("button",{name,exact:true});
const hit=(p:Page,m:boolean,name:string)=>m?button(p,name).tap():button(p,name).press("Enter");
const done=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["clock-calibration"]??[],STORAGE_KEY);
const solutions=[{"time":11,"bad":[],"actual":[1]},{"time":8,"bad":[],"actual":[2,3]},{"time":27,"bad":[],"actual":[3,2]},{"time":8,"bad":[],"actual":[0,2]},{"time":29,"bad":[],"actual":[2,1,4]},{"time":57,"bad":[],"actual":[1,3,7]},{"time":48,"bad":[],"actual":[0,0,3]},{"time":53,"bad":[1],"actual":[2,3,4]},{"time":28,"bad":[3],"actual":[0,3,0,1]},{"time":51,"bad":[3],"actual":[3,3,2,6]},{"time":50,"bad":[1],"actual":[2,0,2,1]},{"time":45,"bad":[2],"actual":[1,3,3,0]}];
async function see(p:Page,time:number,bad:number[],actual?:number[]){
  await value(p).fill(String(time));
  const n=await p.locator(".cc-card").count();
  for(let i=0;i<n;i++){
    await expect(dial(p,i)).toHaveAttribute("data-match",String(!bad.includes(i)));
    if(actual) await expect(dial(p,i)).toHaveAttribute("data-actual",String(actual[i]));
  }
}
for(let start=0;start<12;start+=3) test("Calibrate levels "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+3;i++){
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","clock-calibration-"+String(i+1).padStart(2,"0"));
    const {time,bad,actual}=solutions[i];
    await see(page,time,bad,actual);
    if(bad.length) await hit(page,isMobile,"标记"+labels[bad[0]]+"表");
    await expect(root(page)).toHaveAttribute("data-checked","0");
    expect(await done(page)).not.toContain(i);
    await hit(page,isMobile,"检查");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});
test("Range validation, cycling, arrow controls and reversible drafts",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,0);
  await expect(button(page,"减少一格")).toBeDisabled();
  await hit(page,isMobile,"增加一格");
  await expect(value(page)).toHaveValue("9");
  if(!isMobile){
    await value(page).press("ArrowDown");
    await expect(value(page)).toHaveValue("8");
    await value(page).press("ArrowDown");
    await expect(value(page)).toHaveValue("8");
  }
  for(const invalid of ["","oops","9.5","13","7"]){
    await value(page).fill(invalid);
    await hit(page,isMobile,"检查");
    await expect(value(page)).toHaveAttribute("aria-invalid","true");
    await expect(status(page)).toHaveText("请输入 8 到 12 之间的整数。");
    await expect(root(page)).toHaveAttribute("data-checked","0");
  }
  await see(page,12,[0],[2]);
  await expect(button(page,"增加一格")).toBeDisabled();
  if(!isMobile){
    await value(page).press("ArrowUp");
    await expect(value(page)).toHaveValue("12");
  }
  await hit(page,isMobile,"上一处 · 11");
  await expect(value(page)).toHaveValue("11");
  await expect(page.locator(".cc-cycles")).toContainText("11 格 = 2 圈 × 5 格 + 1 格");
  const undo=page.getByRole("button",{name:"撤销",exact:true});
  await (isMobile?undo.tap():undo.press("Enter"));
  await expect(value(page)).toHaveValue("12");
  await hit(page,isMobile,"减少一格");
  await expect(value(page)).toHaveValue("11");
  if(isMobile) await hit(page,isMobile,"检查"); else await value(page).press("Enter");
  await expect.poll(()=>done(page)).toContain(0);
});
test("Agreement with two dials isn't enough and the faulty record must be named",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,3);
  await see(page,16,[1],[0,4]);
  await hit(page,isMobile,"检查");
  await expect(status(page)).toContainText("有 1 条读数不符");
  await hit(page,isMobile,"看乙表循环");
  await hit(page,isMobile,"上一处 · 14");
  await expect(value(page)).toHaveValue("14");
  await see(page,8,[],[0,2]);
  await hit(page,isMobile,"检查");
  await expect.poll(()=>done(page)).toContain(3);
  await chooseLevel(page,5);
  for(const [t,i] of [[17,1],[27,0],[45,2]]){
    await see(page,t,[i]);
    await hit(page,isMobile,"检查");
    expect(await done(page)).not.toContain(5);
  }
  await see(page,57,[],[1,3,7]);
  await hit(page,isMobile,"检查");
  await expect.poll(()=>done(page)).toContain(5);
  await chooseLevel(page,7);
  await see(page,53,[1],[2,3,4]);
  await hit(page,isMobile,"检查");
  await expect(status(page)).toContainText("先标出");
  await hit(page,isMobile,"标记甲表");
  await hit(page,isMobile,"检查");
  await expect(status(page)).toContainText("不是你标出的");
  await hit(page,isMobile,"标记乙表");
  expect(await done(page)).not.toContain(7);
  await hit(page,isMobile,"检查");
  await expect.poll(()=>done(page)).toContain(7);
});
test("Finale rejects two plausible records and shows the right mismatch",async({page,isMobile},info)=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  await chooseLevel(page,11);
  await hit(page,isMobile,"标记丙表");
  for(const [t,bad] of [[37,[1,3]],[57,[2,3]]] as const){
    await see(page,t,[...bad]);
    await hit(page,isMobile,"检查");
    await expect(status(page)).toHaveText("有 2 条读数不符，这关需要恰好 1 条。");
    expect(await done(page)).not.toContain(11);
  }
  await see(page,45,[2],[1,3,3,0]);
  await expect(dial(page,2).locator("dl")).toHaveText("记录2试算3");
  await hit(page,isMobile,"看丙表循环");
  if(isMobile) for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button,input").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await root(page).locator(".cc-panel").screenshot({path:info.outputPath("clock-"+width+".png"),animations:"disabled"});
  }
  expect(await done(page)).not.toContain(11);
  await hit(page,isMobile,"检查");
  await expect.poll(()=>done(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>done(page)).toContain(11);
  expect(errors).toEqual([]);
});
