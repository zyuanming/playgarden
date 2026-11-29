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

const expanded=[{"at":[0,1,2],"area2":15,"boundary":9,"interior":4},{"at":[0,0,1],"area2":5,"boundary":3,"interior":2},{"at":[0,0,2],"area2":11,"boundary":3,"interior":5},{"at":[0,0,1],"area2":5,"boundary":3,"interior":2},{"at":[0,1,0],"area2":9,"boundary":5,"interior":3},{"at":[0,1,0],"area2":21,"boundary":3,"interior":10},{"at":[0,1,1],"area2":15,"boundary":9,"interior":4},{"at":[0,0,1],"area2":7,"boundary":3,"interior":3},{"at":[1,1,1],"area2":13,"boundary":3,"interior":6},{"at":[1,0,2],"area2":9,"boundary":3,"interior":4},{"at":[1,0,0],"area2":9,"boundary":5,"interior":3},{"at":[1,1,0],"area2":11,"boundary":3,"interior":5},{"at":[0,1,0],"area2":11,"boundary":3,"interior":5},{"at":[1,1,2],"area2":7,"boundary":3,"interior":3},{"at":[1,1,2],"area2":7,"boundary":3,"interior":3},{"at":[0,0,2],"area2":27,"boundary":3,"interior":13},{"at":[1,1,0,0],"area2":14,"boundary":6,"interior":5,"concave":true},{"at":[1,1,1,2],"area2":5,"boundary":5,"interior":1},{"at":[1,1,1,2],"area2":8,"boundary":6,"interior":2},{"at":[1,1,1,1],"area2":22,"boundary":6,"interior":9,"concave":true},{"at":[0,1,1,0],"area2":13,"boundary":7,"interior":4,"concave":true},{"at":[0,1,1,1],"area2":11,"boundary":5,"interior":4,"concave":true},{"at":[0,0,0,2],"area2":30,"boundary":12,"interior":10},{"at":[1,0,1,1],"area2":10,"boundary":8,"interior":2},{"at":[1,1,1,1],"area2":10,"boundary":6,"interior":3,"concave":true},{"at":[1,1,1,1],"area2":25,"boundary":7,"interior":10},{"at":[0,1,1,2],"area2":11,"boundary":5,"interior":4},{"at":[0,0,1,1],"area2":7,"boundary":5,"interior":2,"concave":true},{"at":[1,0,1,0],"area2":19,"boundary":5,"interior":8},{"at":[0,1,1,0],"area2":14,"boundary":6,"interior":5,"concave":true},{"at":[1,0,0,2],"area2":18,"boundary":6,"interior":7},{"at":[1,0,1,1],"area2":16,"boundary":8,"interior":5,"concave":true},{"at":[0,0,1,0],"area2":20,"boundary":6,"interior":8},{"at":[1,1,0,1],"area2":11,"boundary":9,"interior":2,"concave":true},{"at":[0,0,1,1],"area2":13,"boundary":9,"interior":3,"concave":true},{"at":[0,1,1,0],"area2":20,"boundary":10,"interior":6},{"at":[1,1,0,0,2],"area2":18,"boundary":6,"interior":7,"concave":true},{"at":[1,0,0,0,1],"area2":32,"boundary":8,"interior":13,"concave":true},{"at":[0,0,1,0,2],"area2":16,"boundary":6,"interior":6,"concave":true},{"at":[1,1,1,0,0],"area2":21,"boundary":7,"interior":8,"concave":true},{"at":[0,1,1,1,1],"area2":8,"boundary":8,"interior":1,"concave":true},{"at":[1,1,1,1,1],"area2":8,"boundary":10,"interior":0,"concave":true},{"at":[1,0,1,1,2],"area2":22,"boundary":10,"interior":7,"concave":true},{"at":[1,1,1,0,2],"area2":10,"boundary":8,"interior":2,"concave":true},{"at":[1,0,1,1,0],"area2":19,"boundary":9,"interior":6,"concave":true},{"at":[1,1,1,0,2],"area2":14,"boundary":12,"interior":2,"concave":true},{"at":[0,0,0,1,2],"area2":7,"boundary":7,"interior":1,"concave":true},{"at":[1,1,0,0,1],"area2":13,"boundary":5,"interior":5,"concave":true},{"at":[1,0,1,1,1],"area2":11,"boundary":11,"interior":1,"concave":true},{"at":[0,0,1,0,2],"area2":19,"boundary":9,"interior":6,"concave":true},{"at":[0,1,1,1,0],"area2":8,"boundary":6,"interior":2,"concave":true},{"at":[0,1,1,1,1],"area2":7,"boundary":9,"interior":0,"concave":true},{"at":[1,0,0,1,0],"area2":12,"boundary":8,"interior":3,"concave":true},{"at":[0,1,1,0,1],"area2":6,"boundary":8,"interior":0,"concave":true},{"at":[0,0,1,0,2],"area2":10,"boundary":8,"interior":2,"concave":true},{"at":[0,1,0,1,1],"area2":14,"boundary":8,"interior":4,"concave":true},{"at":[1,0,2,1,1],"area2":22,"boundary":6,"interior":9,"concave":true},{"at":[0,1,2,2,1],"area2":9,"boundary":7,"interior":2,"concave":true},{"at":[0,1,2,0,0],"area2":13,"boundary":5,"interior":5,"concave":true},{"at":[0,1,0,2,2],"area2":33,"boundary":7,"interior":14,"concave":true},{"at":[0,0,2,1,0],"area2":21,"boundary":7,"interior":8,"concave":true},{"at":[1,0,2,1,0],"area2":12,"boundary":6,"interior":4,"concave":true},{"at":[0,0,0,2,0],"area2":30,"boundary":12,"interior":10,"concave":true},{"at":[0,0,1,0,2],"area2":14,"boundary":12,"interior":2,"concave":true},{"at":[1,0,0,1,2],"area2":18,"boundary":6,"interior":7,"concave":true},{"at":[1,0,2,0,1],"area2":9,"boundary":5,"interior":3,"concave":true},{"at":[0,0,1,0,2],"area2":10,"boundary":8,"interior":2,"concave":true},{"at":[0,1,2,0,1],"area2":8,"boundary":8,"interior":1,"concave":true},{"at":[0,1,1,0,2],"area2":11,"boundary":7,"interior":3},{"at":[0,0,1,0,0],"area2":5,"boundary":7,"interior":0,"concave":true},{"at":[0,0,1,0,1],"area2":13,"boundary":7,"interior":4,"concave":true},{"at":[0,1,0,1,0],"area2":27,"boundary":11,"interior":9,"concave":true},{"at":[1,0,2,1,1],"area2":18,"boundary":10,"interior":5,"concave":true},{"at":[2,1,0,2,0],"area2":7,"boundary":5,"interior":2,"concave":true},{"at":[2,2,2,0,1],"area2":9,"boundary":11,"interior":0,"concave":true},{"at":[1,0,2,1,1],"area2":24,"boundary":16,"interior":5,"concave":true},{"at":[0,0,2,0,0],"area2":17,"boundary":7,"interior":6,"concave":true},{"at":[2,1,0,2,0],"area2":15,"boundary":5,"interior":6,"concave":true},{"at":[2,0,1,2,1],"area2":25,"boundary":7,"interior":10,"concave":true},{"at":[2,2,2,0,0],"area2":18,"boundary":8,"interior":6,"concave":true},{"at":[2,1,1,0,2],"area2":13,"boundary":5,"interior":5,"concave":true},{"at":[1,1,1,1,0],"area2":22,"boundary":6,"interior":9,"concave":true},{"at":[2,2,0,0,0],"area2":21,"boundary":7,"interior":8,"concave":true},{"at":[2,1,0,2,1],"area2":10,"boundary":6,"interior":3,"concave":true},{"at":[1,1,0,0,1],"area2":8,"boundary":6,"interior":2,"concave":true},{"at":[2,2,1,1,2],"area2":10,"boundary":10,"interior":1,"concave":true},{"at":[0,2,0,1,0],"area2":8,"boundary":8,"interior":1,"concave":true},{"at":[0,2,0,2,2],"area2":12,"boundary":8,"interior":3,"concave":true}];
const menu=(p:Page,m:boolean,name:string)=>{
  const b=p.getByRole("button",{name,exact:true});
  return m?b.tap():b.press("Enter");
};
for(let start=0;start<88;start+=6)test("Draw expanded surveys "+(start+13)+"–"+(Math.min(start+6,88)+12),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let j=start;j<Math.min(start+6,88);j++){
    const i=j+12,r=expanded[j];
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","lattice-survey-"+(i+1));
    await pick(page,isMobile,i,r.at);
    await measured(page,r.area2,r.boundary,r.interior);
    expect(await done(page)).not.toContain(i);
    await hit(page,isMobile,"提交测绘");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});
test("Saved original level, normal next action and a half-square reject",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await pick(page,isMobile,11,rounds[11][0].selected);
  await hit(page,isMobile,"提交测绘");
  await expect.poll(()=>done(page)).toEqual([11]);
  await menu(page,isMobile,"下一关");
  await expect(root(page)).toHaveAttribute("data-board","lattice-survey-13");
  await measured(page,16,6,6);
  await expect(root(page).locator('[data-target="area"]')).toContainText("目标 7.5");
  await hit(page,isMobile,"提交测绘");
  await expect(status(page)).toContainText("面积不符");
  await expect.poll(()=>done(page)).toEqual([11]);
  await pick(page,isMobile,12,[0,1,2]);
  await expect(root(page).locator('[data-target="area"] strong')).toHaveText("7.5");
  await hit(page,isMobile,"提交测绘");
  await expect.poll(()=>done(page)).toEqual([11,12]);
  await page.reload();
  await expect.poll(()=>done(page)).toEqual([11,12]);
});
test("Hollow rings between diagonal stakes and two legitimate surveys",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,28);
  await pick(page,isMobile,28,[1,1,0,0]);
  await measured(page,14,6,5);
  for(const p of ["69","108"]){
    await expect(root(page).locator('.ls-ring[cx="'+p+'"][cy="'+p+'"]')).toBeVisible();
    await expect(root(page).locator('.ls-stake[cx="'+p+'"][cy="'+p+'"]')).toHaveCount(0);
  }
  await expect(root(page).locator(".ls-edge-note")).toContainText("两桩之间的空心圈，也算一个边界点");
  if(isMobile)await root(page).locator(".ls-panel").screenshot({path:info.outputPath("survey29.png"),animations:"disabled"});
  await pick(page,isMobile,28,[1,1,1,2]);
  await measured(page,14,8,4);
  await hit(page,isMobile,"提交测绘");
  await expect(status(page)).toContainText("边界点数不符");
  await menu(page,isMobile,"撤销");
  await expect(button(page,"D 选 (3, 3)")).toHaveAttribute("aria-pressed","true");
  await pick(page,isMobile,28,[1,1,0,0]);
  await hit(page,isMobile,"提交测绘");
  await expect.poll(()=>done(page)).toContain(28);
  await chooseLevel(page,68);
  for(const choice of [[1,0,2,1,1],[1,0,2,2,2]]){
    await pick(page,isMobile,68,choice);
    await measured(page,22,6,9);
    await expect(root(page)).toHaveAttribute("data-won","false");
    await hit(page,isMobile,"提交测绘");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(68);
    await menu(page,isMobile,"重来");
  }
});
test("Final overlap cannot spoof matching targets",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  await pick(page,isMobile,99,[0,1,1,0,0]);
  await expect(root(page)).toHaveAttribute("data-valid","false");
  await expect(root(page).locator(".ls-fill,.ls-ring")).toHaveCount(0);
  await expect(root(page).locator(".ls-edge[data-bad=true]").first()).toBeVisible();
  await expect(root(page).locator('[data-target="area"] strong')).toHaveText("—");
  await expect(root(page).locator('[data-target="boundary"] strong')).toHaveText("—");
  await hit(page,isMobile,"提交测绘");
  await expect(status(page)).toContainText("交叉、接触或重叠");
  for(const [choice,a,b,i,msg] of [
    [[1,2,0,1,2],12,6,4,"边界点数不符"],[[0,0,1,0,0],24,8,9,"面积不符"],
  ] as const){
    await pick(page,isMobile,99,choice);
    await measured(page,a,b,i);
    await hit(page,isMobile,"提交测绘");
    await expect(status(page)).toContainText(msg);
    expect(await done(page)).not.toContain(99);
  }
  await pick(page,isMobile,99,[0,2,0,2,2]);
  await measured(page,12,8,3);
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(root(page).locator(".ls-row button")).toHaveCount(15);
    await root(page).locator(".ls-panel").screenshot({path:info.outputPath("survey100-"+width+".png"),animations:"disabled"});
  }
  expect(await done(page)).not.toContain(99);
  await hit(page,isMobile,"提交测绘");
  await expect.poll(()=>done(page)).toContain(99);
});
