import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";
import {latticeSurveyLevels} from "../src/games/latticeSurveyLevels";
const title="格点测绘",letters="ABCDE";
const root=(p:Page)=>p.locator(".lattice-survey");
const button=(p:Page,label:string)=>root(p).getByRole("button",{name:label,exact:true});
const hit=(p:Page,m:boolean,label:string)=>m?button(p,label).tap():button(p,label).press("Enter");
const status=(p:Page)=>root(p).locator(".ls-status");
const done=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["lattice-survey"]??[],STORAGE_KEY);
const rounds=[[{"selected":[0,0,1],"area2":15,"boundary":5,"interior":6}],[{"selected":[0,0,1],"area2":15,"boundary":5,"interior":6}],[{"selected":[0,1,1],"area2":14,"boundary":4,"interior":6}],[{"selected":[0,1,1,1],"area2":7,"boundary":5,"interior":2}],[{"selected":[0,1,0,0],"area2":5,"boundary":5,"interior":1}],[{"selected":[0,1,0,1],"area2":6,"boundary":4,"interior":2},{"selected":[1,1,1,0],"area2":6,"boundary":4,"interior":2}],[{"selected":[0,1,0,0],"area2":10,"boundary":4,"interior":4}],[{"selected":[0,2,1,0],"area2":6,"boundary":6,"interior":1}],[{"selected":[1,1,0,1,0],"area2":11,"boundary":5,"interior":4}],[{"selected":[1,1,1,1,2],"area2":15,"boundary":7,"interior":5}],[{"selected":[0,1,2,0,1],"area2":6,"boundary":8,"interior":0},{"selected":[2,1,0,2,2],"area2":6,"boundary":8,"interior":0}],[{"selected":[1,2,0,2,0],"area2":16,"boundary":8,"interior":5}]];
async function pick(p:Page,m:boolean,level:number,selected:readonly number[]){
  for(const [i,k] of selected.entries()){
    const [x,y]=latticeSurveyLevels[level].choices[i][k];
    const label=letters[i]+" 选 ("+x+", "+y+")";
    if(await button(p,label).getAttribute("aria-pressed")!=="true")await hit(p,m,label);
  }
}
async function measured(p:Page,area2:number,boundary:number,interior:number){
  await expect(root(p)).toHaveAttribute("data-valid","true");
  await expect(root(p)).toHaveAttribute("data-area2",String(area2));
  await expect(root(p).locator(".ls-ring")).toHaveCount(boundary);
  await expect(root(p).locator(".ls-inside")).toHaveCount(interior);
}
for(let start=0;start<12;start+=3)test("Draw accepted surveys "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+3;i++)for(const [j,r] of rounds[i].entries()){
    await chooseLevel(page,i);
    if(j){
      const restart=page.getByRole("button",{name:"重来",exact:true});
      await (isMobile?restart.tap():restart.press("Enter"));
    }
    await expect(root(page)).toHaveAttribute("data-board","lattice-survey-"+String(i+1).padStart(2,"0"));
    await pick(page,isMobile,i,r.selected);
    await measured(page,r.area2,r.boundary,r.interior);
    if(i===1) await expect(root(page).locator('[data-target="area"] strong')).toHaveText("7.5");
    if(i===6||i===9||i===11)await expect(root(page)).toHaveAttribute("data-concave","true");
    if(!j)expect(await done(page)).not.toContain(i);
    await hit(page,isMobile,"提交测绘");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});
test("Final outline rejects overlap, same area or same boundary independently",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await pick(page,isMobile,11,[1,0,0,2,0]);
  await expect(root(page)).toHaveAttribute("data-valid","false");
  await expect(root(page).locator(".ls-fill")).toHaveCount(0);
  await expect(root(page).locator(".ls-edge[data-bad=true]").first()).toBeVisible();
  await expect(root(page).locator('[data-target="area"] strong')).toHaveText("—");
  await hit(page,isMobile,"提交测绘");
  await expect(status(page)).toContainText("交叉、接触或重叠");
  for(const [choice,a,b,i,fail] of [
    [[0,1,0,2,0],16,10,4,"边界点数不符"],[[1,1,0,2,0],20,8,7,"面积不符"],
  ] as const){
    await pick(page,isMobile,11,choice);
    await measured(page,a,b,i);
    await hit(page,isMobile,"提交测绘");
    await expect(status(page)).toContainText(fail);
    expect(await done(page)).not.toContain(11);
  }
  await pick(page,isMobile,11,[1,2,0,2,0]);
  await measured(page,16,8,5);
  const undo=page.getByRole("button",{name:"撤销",exact:true});
  await (isMobile?undo.tap():undo.press("Enter"));
  await measured(page,20,8,7);
  await pick(page,isMobile,11,[1,2,0,2,0]);
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(root(page).locator(".ls-row button")).toHaveCount(15);
    await root(page).locator(".ls-panel").screenshot({path:info.outputPath("survey-"+width+".png"),animations:"disabled"});
  }
  expect(await done(page)).not.toContain(11);
  await hit(page,isMobile,"提交测绘");
  await expect.poll(()=>done(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>done(page)).toContain(11);
});
