import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {bloomExpansionReplays} from "./bloom-catalog-replays";
import {STORAGE_KEY} from "../src/lib/progress";
const title="目录快筛", root=(p:Page)=>p.locator(".bloom-catalog");
const menu=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const button=(p:Page,name:string)=>root(p).getByRole("button",{name,exact:true});
const hit=(m:boolean,b:ReturnType<Page["locator"]>)=>m?b.tap():b.press("Enter");
const choose=async(p:Page,m:boolean,rules:string)=>{for(const i of rules)await hit(m,button(p,"规则 "+i));};
const goal=(p:Page,i:number)=>root(p).locator('.bc-goals [data-shift="'+i+'"]');
const saved=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["bloom-catalog"]??[],STORAGE_KEY);
const accepted=[[["D",[]]],[["23",[0]]],[["24",[0]]],[["23",[0]],["24",[0]]],[["23",[0]]],[["134",[0]]],[["46",[4]]],[["126",[2]],["136",[0]]],[["45",[0,0]]],[["134",[2,0]]],[["245",[0,1]],["167",[1,0]]],[["147",[5,1]]], ...bloomExpansionReplays] as const;

for(let start=0;start<100;start+=5)test("Verified plans "+(start+1)+"–"+(start+5),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+5;i++){
    await chooseLevel(page,i);
    for(const [j,[plan,expected]] of accepted[i].entries()){
      if(j)await hit(isMobile,menu(page,"重来"));
      if(!i)await hit(isMobile,button(page,"查询 D"));else await choose(page,isMobile,plan);
      for(const [s,cost] of expected.entries()){
        await expect(goal(page,s)).toHaveAttribute("data-cost",String(cost));
        await expect(goal(page,s)).toHaveAttribute("data-budget","true");
        await expect(goal(page,s)).toHaveAttribute("data-priority","true");
      }
      if(!j)expect(await saved(page)).not.toContain(i);
      await hit(isMobile,button(page,i?"提交规则":"提交查询"));
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>saved(page)).toContain(i);
    }
  }
  expect(errors).toEqual([]);
});

test("Both books are absent but only the dark lamp rules one out",async({page,isMobile},info)=>{
  await openGame(page,title);
  const lamp=(i:number)=>root(page).locator('[data-cell="'+i+'"]');
  await expect(root(page).getByLabel("本关任务")).toContainText("全亮只代表可能有");
  await expect(button(page,"提交查询")).toBeDisabled();
  await expect(button(page,"查询 C")).toContainText("全亮，查原册");
  await expect(button(page,"查询 D")).toContainText("有暗格，跳过");
  await hit(isMobile,button(page,"查询 C"));
  await expect(root(page).locator(".bc-trace")).toContainText("翻原册才知道没登记");
  for(const i of [1,2,7])await expect(lamp(i)).toHaveAttribute("data-traced","true");
  await hit(isMobile,button(page,"提交查询"));
  await expect(root(page)).toHaveAttribute("data-won","false");
  await hit(isMobile,button(page,"查询 D"));
  await expect(lamp(5)).toHaveAttribute("data-lit","false");
  await expect(lamp(5)).toHaveAttribute("data-traced","true");
  await expect(root(page).locator(".bc-trace")).toHaveAttribute("data-dark","5");
  if(isMobile){
    await page.setViewportSize({width:360,height:844});
    await root(page).locator(".bc-panel").screenshot({path:info.outputPath("first-360.png"),animations:"disabled"});
  }
  await hit(isMobile,button(page,"提交查询"));
  await expect(root(page)).toHaveAttribute("data-won","true");
  await chooseLevel(page,1);
  await choose(page,isMobile,"12");
  await expect(goal(page,0)).toHaveAttribute("data-cost","1");
  await expect(lamp(2)).toHaveAttribute("data-lit","true");
  await hit(isMobile,button(page,"规则 1"));
  await hit(isMobile,button(page,"规则 3"));
  await expect(lamp(2)).toHaveAttribute("data-lit","false");
  await expect(button(page,"查询 C")).toHaveAttribute("data-look","false");
  await expect(button(page,"查询 D")).toHaveAttribute("data-look","false");
  for(const i of [4,7,9])await expect(lamp(i)).toHaveAttribute("data-lit","true");
  await expect(root(page).locator('.bc-lamps [data-lit="true"]')).toHaveCount(3);
});

test("Second shift previews independently, and partial rules survive a reload",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,10);
  if(!isMobile){
    await button(page,"规则 1").focus();
    await page.keyboard.press("Tab");
    await expect(button(page,"规则 2")).toBeFocused();
    await page.keyboard.press("2");
  }else await choose(page,true,"2");
  await choose(page,isMobile,"4");
  await hit(isMobile,menu(page,"撤销"));
  await expect(button(page,"规则 4")).toHaveAttribute("aria-pressed","false");
  await choose(page,isMobile,"4");
  await page.reload();
  await page.getByRole("textbox",{name:"搜索游戏"}).fill(title);
  await menu(page,"开始玩"+title).click();
  await expect(root(page)).toHaveAttribute("data-level","11");
  for(const i of [2,4])await expect(button(page,"规则 "+i)).toHaveAttribute("aria-pressed","true");
  await choose(page,isMobile,"5");
  await expect(goal(page,0)).toHaveAttribute("data-cost","0");
  await expect(goal(page,1)).toHaveAttribute("data-cost","1");
  await expect(button(page,"查询 D")).toContainText("已登记");
  await hit(isMobile,button(page,"晚班"));
  await expect(button(page,"查询 D")).toContainText("1 分钟");
  await expect(button(page,"查询 E")).toContainText("已登记");
  await expect(root(page).locator('.bc-rules [aria-pressed="true"]')).toHaveCount(3);
  await hit(isMobile,button(page,"提交规则"));
  await expect(root(page)).toHaveAttribute("data-won","true");
});

test("Finale separates early budget, late budget, and priority, with phone-size controls",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  for(const [rules,expected,failed] of [["124",[8,0],[false,true,true]],["135",[0,4],[true,false,true]],["356",[3,0],[true,true,false]]] as const){
    await hit(isMobile,menu(page,"重来"));
    await choose(page,isMobile,rules);
    await hit(isMobile,button(page,"提交规则"));
    await expect(root(page)).toHaveAttribute("data-won","false");
    for(const [i,cost] of expected.entries()){
      await expect(goal(page,i)).toHaveAttribute("data-cost",String(cost));
      await expect(goal(page,i)).toHaveAttribute("data-budget",String(failed[i]));
    }
    await expect(goal(page,0)).toHaveAttribute("data-priority",String(failed[2]));
  }
  expect(await saved(page)).not.toContain(11);
  await hit(isMobile,menu(page,"重来"));
  await choose(page,isMobile,"147");
  await expect(goal(page,0)).toHaveAttribute("data-cost","5");
  await expect(goal(page,1)).toHaveAttribute("data-cost","1");
  await hit(isMobile,button(page,"晚班"));
  await hit(isMobile,button(page,"查询 D"));
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await root(page).locator("button").evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44;}))).toBe(true);
    await root(page).locator(".bc-panel").screenshot({path:info.outputPath("bloom-"+width+".png"),animations:"disabled"});
  }
  await hit(isMobile,button(page,"提交规则"));
  await expect(root(page)).toHaveAttribute("data-won","true");
});

async function reloadGame(p:Page){
  await p.reload();
  await p.getByRole("textbox",{name:"搜索游戏"}).fill(title);
  await menu(p,"开始玩"+title).click();
}

test("A shipped level 12 save advances into level 13",async({page,isMobile})=>{
  await openGame(page,title);
  await page.evaluate(()=>{
    localStorage.setItem("playgarden.bloom-catalog.v1.selected","11");
    localStorage.setItem("playgarden.bloom-catalog.v1.round.11","[1,9]");
  });
  await reloadGame(page);
  await expect(root(page)).toHaveAttribute("data-level","12");
  for(const i of [1,4])await expect(button(page,"规则 "+i)).toHaveAttribute("aria-pressed","true");
  await choose(page,isMobile,"7");
  await hit(isMobile,button(page,"提交规则"));
  await expect(root(page)).toHaveAttribute("data-won","true");
  await hit(isMobile,page.getByLabel("通关操作").getByRole("button",{name:"下一关",exact:true}));
  await expect(root(page)).toHaveAttribute("data-level","13");
  await choose(page,isMobile,"14");
  await expect(goal(page,0)).toHaveAttribute("data-cost","0");
  await hit(isMobile,button(page,"提交规则"));
  await expect.poll(()=>saved(page)).toEqual(expect.arrayContaining([11,12]));
});

test("Level 59 shifts the sole full-catalog lookup to a different book",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,58);
  const queue=()=>root(page).locator('.bc-query [data-look="true"]').filter({hasNotText:'已登记'});
  await choose(page,isMobile,"156");
  await expect(goal(page,0)).toHaveAttribute("data-cost","2");
  await expect(queue()).toHaveCount(1);
  await expect(queue().first()).toHaveAttribute("data-row","I");
  await hit(isMobile,button(page,"晚班"));
  await expect(queue()).toHaveCount(0);
  await hit(isMobile,button(page,"提交规则"));
  await expect(root(page)).toHaveAttribute("data-won","true");
  await hit(isMobile,menu(page,"重来"));
  await choose(page,isMobile,"367");
  await expect(goal(page,1)).toHaveAttribute("data-cost","1");
  await expect(queue()).toHaveCount(0);
  await hit(isMobile,button(page,"晚班"));
  await expect(queue()).toHaveCount(1);
  await expect(queue().first()).toHaveAttribute("data-row","D");
  await hit(isMobile,button(page,"提交规则"));
  await expect(root(page)).toHaveAttribute("data-won","true");
});

test("Finale requires both budgets and both priority queries",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  for(const [rules,costs,failed] of [["123",[20,0],"budget 0"],["124",[6,10],"budget 1"],["134",[9,0],"priority 0"],["146",[7,2],"priority 1"]] as const){
    await hit(isMobile,menu(page,"重来"));await choose(page,isMobile,rules);
    await hit(isMobile,button(page,"提交规则"));
    await expect(root(page)).toHaveAttribute("data-won","false");
    for(const [s,cost] of costs.entries()){
      await expect(goal(page,s)).toHaveAttribute("data-cost",String(cost));
      for(const condition of ["budget","priority"])await expect(goal(page,s)).toHaveAttribute("data-"+condition,String(failed!==condition+" "+s));
    }
    expect(await saved(page)).not.toContain(99);
  }
  await hit(isMobile,menu(page,"重来"));
  await choose(page,isMobile,"15");await reloadGame(page);
  await expect(root(page)).toHaveAttribute("data-level","100");
  for(const i of [1,5])await expect(button(page,"规则 "+i)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,menu(page,"撤销"));
  await expect(button(page,"规则 5")).toHaveAttribute("aria-pressed","false");
  await hit(isMobile,menu(page,"提示"));
  await expect(root(page).locator('.bc-rules [data-hint=true]')).toHaveCount(1);
  await choose(page,isMobile,"57");
  await expect(goal(page,0)).toContainText("急单 C");
  await expect(goal(page,1)).toContainText("急单 D");
  await expect(goal(page,0)).toHaveAttribute("data-cost","15");
  await expect(goal(page,1)).toHaveAttribute("data-cost","5");
  await expect(button(page,"查询 C")).toHaveAttribute("data-look","false");
  await hit(isMobile,button(page,"晚班"));
  await expect(button(page,"查询 D")).toHaveAttribute("data-look","false");
  await expect(root(page).locator('.bc-rules [aria-pressed=true]')).toHaveCount(3);
  await expect(root(page).locator('.bc-rules button')).toHaveCount(7);
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await root(page).locator("button").evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44;}))).toBe(true);
    await root(page).locator(".bc-panel").screenshot({path:info.outputPath("hundred-"+width+".png"),animations:"disabled"});
  }
  await hit(isMobile,button(page,"提交规则"));
  await expect(root(page)).toHaveAttribute("data-won","true");
});
