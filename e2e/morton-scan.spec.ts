import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {mortonScanExpansionReplays} from "./morton-scan-replays";
import {STORAGE_KEY} from "../src/lib/progress";
const title="Z 序扫描", root=(p:Page)=>p.locator(".morton-scan");
const button=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const gap=(p:Page,i:number)=>root(p).getByRole("button",{name:new RegExp("^间隔 "+i+"，")});
const hit=(mobile:boolean,b:ReturnType<Page["locator"]>)=>mobile?b.tap():b.press("Enter");
const read=(p:Page)=>root(p).locator(".ms-result");
const stat=(p:Page,i:number)=>root(p).locator('[data-stat="'+i+'"]');
const submit=(p:Page,m:boolean)=>hit(m,button(p,"提交读取"));
async function reloadGame(p:Page){
  await p.reload();
  await p.getByRole("textbox",{name:"搜索游戏"}).fill(title);
  await button(p,"开始玩"+title).click();
}
const saved=(p:Page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)??"{}").completed?.["morton-scan"]??[],STORAGE_KEY);
const accepts=[
  [[[],"0–15",0,16]],
  [[[],"1 · 3–7 · 9 · 11–16 · 18 · 24 · 26",0,6]],
  [[[],"0–7",0,8]],
  [[[1],"0–5 · 16–17 · 20–21",2,6],[[3],"0–1 · 4–5 · 16–21",2,6]],
  [[[2,3],"3 · 6–15",2,10]],
  [[[2],"7 · 13–19 · 24–25",4,7],[[3],"7 · 13 · 18–25",4,8]],
  [[[1,2],"6–19 · 24–27 · 36–37 · 48–49",6,14],[[2,3],"6–7 · 12–27 · 36–37 · 48–49",6,16]],
  [[[1,4,5],"13–15 · 24–27 · 37–51",10,15]],
  [[[1,3,4,6],"10–15 · 26–37 · 48–53",8,12]],
  [[[1,2,3,7],"3–15 · 18–19 · 24–27 · 33–39 · 48–51",5,13]],
  [[[2,3,4,6,8,10],"7 · 13–22 · 24–30 · 37–39 · 48–54",8,10],[[2,3,5,6,8,10],"7 · 13–19 · 22–30 · 37–39 · 48–54",7,9]],
  [[[2,5],"14–15 · 26–30 · 36–39 · 48–54",3,7]],
  ...mortonScanExpansionReplays,
] as const;
for(let start=0;start<100;start+=5)test("Actual scans "+(start+1)+"–"+(start+5),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+5;i++){
    await chooseLevel(page,i);
    for(const [j,[ids,ranges,extra,span]] of accepts[i].entries()){
      if(j)await hit(isMobile,button(page,"重来"));
      for(const id of ids)await hit(isMobile,gap(page,id));
      await expect(read(page)).toHaveText(ranges);
      await expect(stat(page,0).locator("b")).toHaveText(ranges.split(" · ").length+" 次");
      await expect(stat(page,1).locator("b")).toHaveText(extra+" 条");
      await expect(stat(page,2).locator("b")).toHaveText("0 格");
      await expect(stat(page,3).locator("b")).toHaveText(span+" 条");
      await expect(root(page).locator(".ms-grid [data-extra=true]")).toHaveCount(extra);
      if(!j)expect(await saved(page)).not.toContain(i);
      await submit(page,isMobile);
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>saved(page)).toContain(i);
    }
  }
  expect(errors).toEqual([]);
});
test("Show a spatial jump inside the same disk run and restore a partial solution",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,8);
  const grid=root(page).locator(".ms-grid");
  await expect(grid.locator("[data-witness=true]")).toHaveCount(2);
  await expect(grid.locator(":scope > div").nth(31)).toHaveAttribute("data-key","31");
  await expect(grid.locator(":scope > div").nth(32)).toHaveAttribute("data-key","32");
  await expect(root(page).locator(".ms-disk")).toContainText("都属于 30–33");
  if(!isMobile){
    await gap(page,2).focus();await page.keyboard.press("Tab");await expect(gap(page,3)).toBeFocused();
  }
  await hit(isMobile,gap(page,1));
  if(isMobile)await root(page).locator(".ms-panel").screenshot({path:info.outputPath("jump.png")});
  await page.reload();
  if(!(await page.locator(".game-main").count()))await page.getByRole("textbox",{name:"搜索游戏"}).fill(title).then(()=>button(page,"开始玩"+title).click());
  await expect(root(page)).toHaveAttribute("data-board","9");
  await expect(gap(page,1)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,button(page,"撤销"));
  await expect(gap(page,1)).toHaveAttribute("aria-pressed","false");
  await hit(isMobile,button(page,"提示"));
  await expect(gap(page,1)).toHaveAttribute("data-hint","true");
});
test("Independent finale limits and mobile surfaces",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  for(const [ids,failing] of [[[],0],[[1,5],1],[[2,3],2],[[4,5],3]] as const){
    await hit(isMobile,button(page,"重来"));
    for(const i of ids)await hit(isMobile,gap(page,i));
    await submit(page,isMobile);
    await expect(root(page)).toHaveAttribute("data-won","false");
    for(let i=0;i<4;i++)await expect(stat(page,i)).toHaveAttribute("data-match",String(i!==failing));
    if(failing===2)await expect(root(page).locator('.ms-grid [data-key="34"]')).toHaveAttribute("data-extra","true");
  }
  await hit(isMobile,button(page,"重来"));
  for(const i of [2,5])await hit(isMobile,gap(page,i));
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await root(page).locator("button").evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44;}))).toBe(true);
    await root(page).locator(".ms-panel").screenshot({path:info.outputPath("final-"+width+".png"),animations:"disabled"});
  }
  await submit(page,isMobile);
  await expect(root(page)).toHaveAttribute("data-won","true");
});

test("Resume the original level 12 save and continue into the expansion",async({page,isMobile})=>{
  await openGame(page,title);
  await page.evaluate(()=>{
    localStorage.setItem("playgarden.morton-scan.v1.selected","11");
    localStorage.setItem("playgarden.morton-scan.v1.round.11","[2]");
  });
  await reloadGame(page);
  await expect(root(page)).toHaveAttribute("data-board","12");
  await expect(gap(page,2)).toHaveAttribute("aria-pressed","true");
  await expect(gap(page,5)).toHaveAttribute("aria-pressed","false");
  await hit(isMobile,gap(page,5));
  await submit(page,isMobile);
  await expect(root(page)).toHaveAttribute("data-won","true");
  await hit(isMobile,page.getByLabel("通关操作").getByRole("button",{name:"下一关",exact:true}));
  await expect(root(page)).toHaveAttribute("data-board","13");
  for(const i of [3,4])await hit(isMobile,gap(page,i));
  await expect(read(page)).toHaveText("39 · 45 · 50–61");
  await submit(page,isMobile);
  await expect.poll(()=>saved(page)).toEqual(expect.arrayContaining([11,12]));
});

test("Ten-gap finale flags exactly one error at a time and saves its preview",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  const buttons=root(page).locator(".ms-gap-list button");
  await expect(buttons).toHaveCount(10);
  if(!isMobile){
    await gap(page,8).focus();await page.keyboard.press("Tab");await expect(gap(page,9)).toBeFocused();
  }
  await hit(isMobile,button(page,"提示"));
  await expect(root(page).locator('.ms-gap-list button[data-hint="true"]')).toHaveCount(1);
  const protectedCell=root(page).locator('.ms-grid [data-key="40"]');
  for(const [ids,fail] of [[[],0],[[1,2,3,5,7],1],[[1,2,3,7,8],2],[[2,3,4,7,9],3]] as const){
    await hit(isMobile,button(page,"重来"));
    for(const i of ids)await hit(isMobile,gap(page,i));
    await submit(page,isMobile);
    await expect(root(page)).toHaveAttribute("data-won","false");
    for(let i=0;i<4;i++)await expect(stat(page,i)).toHaveAttribute("data-match",String(i!==fail));
    await expect(protectedCell).toHaveAttribute("data-extra",String(fail===2));
    expect(await saved(page)).not.toContain(99);
  }
  await hit(isMobile,button(page,"重来"));
  for(const i of [1,2,3])await hit(isMobile,gap(page,i));
  await reloadGame(page);
  await expect(root(page)).toHaveAttribute("data-board","100");
  for(const i of [1,2,3])await expect(gap(page,i)).toHaveAttribute("aria-pressed","true");
  for(const i of [7,9])await hit(isMobile,gap(page,i));
  await expect(read(page)).toHaveText("3–15 · 18–19 · 24–27 · 33–39 · 41–51 · 56–59");
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await root(page).locator("button").evaluateAll(bs=>bs.every(b=>{
      const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44;
    }))).toBe(true);
    await root(page).locator(".ms-panel").screenshot({path:info.outputPath("hundred-"+width+".png"),animations:"disabled"});
  }
  await submit(page,isMobile);
  await expect.poll(()=>saved(page)).toContain(99);
});
