import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";
import {gardenBallotLevels} from "../src/games/gardenBallotLevels";
const title="花园选票";
const root=(p:Page)=>p.locator(".garden-ballot");
const button=(p:Page,label:string)=>root(p).getByRole("button",{name:label,exact:true});
const hit=(p:Page,m:boolean,label:string)=>m?button(p,label).tap():button(p,label).press("Enter");
const round=(p:Page)=>root(p).locator(".gb-round");
const status=(p:Page)=>root(p).locator(".gb-status");
const saved=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["garden-ballot"]??[],STORAGE_KEY);
const winners=[[{"choices":[2],"winner":"B","rounds":[{"alive":"ABC","votes":[2,3,0],"out":null,"tie":[]}]}],[{"choices":[1],"winner":"A","rounds":[{"alive":"ABC","votes":[4,1,4],"out":"B","tie":["B"]},{"alive":"AC","votes":[5,4],"out":null,"tie":[]}]}],[{"choices":[1],"winner":"A","rounds":[{"alive":"ABC","votes":[3,4,3],"out":"C","tie":["A","C"]},{"alive":"AB","votes":[6,4],"out":null,"tie":[]}]}],[{"choices":[1,2],"winner":"B","rounds":[{"alive":"ABC","votes":[5,4,4],"out":"C","tie":["B","C"]},{"alive":"AB","votes":[6,7],"out":null,"tie":[]}]}],[{"choices":[0,2],"winner":"A","rounds":[{"alive":"ABC","votes":[4,4,5],"out":"B","tie":["A","B"]},{"alive":"AC","votes":[7,6],"out":null,"tie":[]}]}],[{"choices":[0,1],"winner":"B","rounds":[{"alive":"ABC","votes":[5,6,5],"out":"C","tie":["A","C"]},{"alive":"AB","votes":[7,9],"out":null,"tie":[]}]},{"choices":[2,1],"winner":"B","rounds":[{"alive":"ABC","votes":[5,6,5],"out":"C","tie":["A","C"]},{"alive":"AB","votes":[7,9],"out":null,"tie":[]}]}],[{"choices":[0,1],"winner":"C","rounds":[{"alive":"ABCD","votes":[1,5,6,1],"out":"D","tie":["A","D"]},{"alive":"ABC","votes":[2,5,6],"out":"A","tie":["A"]},{"alive":"BC","votes":[6,7],"out":null,"tie":[]}]}],[{"choices":[2,1],"winner":"A","rounds":[{"alive":"ABCD","votes":[3,4,5,3],"out":"D","tie":["A","D"]},{"alive":"ABC","votes":[6,4,5],"out":"B","tie":["B"]},{"alive":"AC","votes":[9,6],"out":null,"tie":[]}]}],[{"choices":[1,2,2],"winner":"C","rounds":[{"alive":"ABCD","votes":[4,2,7,2],"out":"D","tie":["B","D"]},{"alive":"ABC","votes":[4,4,7],"out":"B","tie":["A","B"]},{"alive":"AC","votes":[7,8],"out":null,"tie":[]}]}],[{"choices":[0,0,2],"winner":"B","rounds":[{"alive":"ABCD","votes":[5,6,2,2],"out":"D","tie":["C","D"]},{"alive":"ABC","votes":[5,6,4],"out":"C","tie":["C"]},{"alive":"AB","votes":[7,8],"out":null,"tie":[]}]},{"choices":[2,0,2],"winner":"B","rounds":[{"alive":"ABCD","votes":[5,6,2,2],"out":"D","tie":["C","D"]},{"alive":"ABC","votes":[5,6,4],"out":"C","tie":["C"]},{"alive":"AB","votes":[7,8],"out":null,"tie":[]}]}],[{"choices":[2,2,1],"winner":"B","rounds":[{"alive":"ABCDE","votes":[4,6,1,2,4],"out":"C","tie":["C"]},{"alive":"ABDE","votes":[4,6,3,4],"out":"D","tie":["D"]},{"alive":"ABE","votes":[6,7,4],"out":"E","tie":["E"]},{"alive":"AB","votes":[8,9],"out":null,"tie":[]}]}],[{"choices":[1,0,2],"winner":"A","rounds":[{"alive":"ABCDE","votes":[3,2,3,4,5],"out":"B","tie":["B"]},{"alive":"ACDE","votes":[5,3,4,5],"out":"C","tie":["C"]},{"alive":"ADE","votes":[6,4,7],"out":"D","tie":["D"]},{"alive":"AE","votes":[9,8],"out":null,"tie":[]}]}]];
async function pick(p:Page,m:boolean,level:number,cards:readonly number[]){
  for(const [i,k] of cards.entries()){
    const label="信封 "+(i+1)+" 选 "+gardenBallotLevels[level].cards[i][k];
    if(await button(p,label).getAttribute("aria-pressed")!=="true")await hit(p,m,label);
  }
}
async function last(p:Page,m:boolean){
  while(await button(p,"下一轮").isEnabled())await hit(p,m,"下一轮");
}
for(let start=0;start<12;start+=3)test("Ballot rounds "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+3;i++)for(const [j,replay] of winners[i].entries()){
    await chooseLevel(page,i);
    if(j){
      const restart=page.getByRole("button",{name:"重来",exact:true});
      await (isMobile?restart.tap():restart.press("Enter"));
    }
    await expect(root(page)).toHaveAttribute("data-board","garden-ballot-"+String(i+1).padStart(2,"0"));
    await expect(button(page,"开始计票")).toBeDisabled();
    await pick(page,isMobile,i,replay.choices);
    if(j===0)expect(await saved(page)).not.toContain(i);
    await hit(page,isMobile,"开始计票");
    for(const [k,r] of replay.rounds.entries()){
      await expect(round(page)).toHaveAttribute("data-round",String(k+1));
      await expect(round(page)).toHaveAttribute("data-active",r.alive);
      await expect(round(page)).toHaveAttribute("data-out",r.out??"");
      for(const [v,c] of [...r.alive].entries())await expect(round(page).locator('[data-project="'+c+'"]')).toHaveAttribute("data-votes",String(r.votes[v]));
      if(k<replay.rounds.length-1)await hit(page,isMobile,"下一轮");
    }
    await expect(round(page)).toHaveAttribute("data-winner",replay.winner);
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>saved(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});
test("A tied minimum and exactly half require another round",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,2);
  await pick(page,isMobile,2,[1]);
  await hit(page,isMobile,"开始计票");
  await expect(round(page)).toHaveAttribute("data-out","C");
  await expect(round(page)).toContainText("最低票并列：风铃、花墙");
  await expect(button(page,"上一轮")).toBeDisabled();
  await hit(page,isMobile,"下一轮");
  await expect(round(page)).toContainText("花墙 → 风铃 +3");
  await expect.poll(()=>saved(page)).toContain(2);
  await hit(page,isMobile,"上一轮");
  await expect(round(page)).toHaveAttribute("data-out","C");
  await chooseLevel(page,2);
  const restart=page.getByRole("button",{name:"重来",exact:true});
  await (isMobile?restart.tap():restart.press("Enter"));
  await pick(page,isMobile,2,[0]);
  await hit(page,isMobile,"开始计票");
  await expect(round(page).locator('[data-project="B"]')).toHaveAttribute("data-votes","5");
  await expect(round(page)).toHaveAttribute("data-winner","");
  await expect(button(page,"下一轮")).toBeEnabled();
});
test("Final goals fail independently; a trailing project can still win",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await pick(page,isMobile,11,[1,0]);
  await expect(button(page,"开始计票")).toBeDisabled();
  const undo=page.getByRole("button",{name:"撤销",exact:true});
  await (isMobile?undo.tap():undo.press("Enter"));
  await expect(root(page).getByRole("group",{name:"信封 2"}).locator('[aria-pressed="true"]')).toHaveCount(0);
  for(const [cards,failing] of [[[2,0,2],"first"],[[1,0,0],"pair"],[[0,0,0],"winner"]] as const){
    await pick(page,isMobile,11,cards);
    await hit(page,isMobile,"开始计票");
    await last(page,isMobile);
    await expect(root(page).locator('[data-match="false"]')).toHaveCount(1);
    await expect(root(page).locator('[data-goal="'+failing+'"]')).toHaveAttribute("data-match","false");
    await expect(root(page).locator('[data-match="true"]')).toHaveCount(2);
    expect(await saved(page)).not.toContain(11);
  }
  await pick(page,isMobile,11,[1,0,2]);
  await hit(page,isMobile,"开始计票");
  await expect(round(page)).toHaveAttribute("data-active","ABCDE");
  await expect(round(page).locator('[data-project="E"]')).toHaveAttribute("data-votes","5");
  await expect(round(page).locator('[data-project="A"]')).toHaveAttribute("data-votes","3");
  if(isMobile) for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button").evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await root(page).locator(".gb-panel").screenshot({path:info.outputPath("ballot-"+width+".png"),animations:"disabled"});
  }
  expect(await saved(page)).not.toContain(11);
  await last(page,isMobile);
  await expect(round(page)).toHaveAttribute("data-active","AE");
  await expect(round(page)).toHaveAttribute("data-winner","A");
  await expect(round(page).locator('[data-project="A"]')).toHaveAttribute("data-votes","9");
  await expect(round(page).locator('[data-project="E"]')).toHaveAttribute("data-votes","8");
  await expect(status(page)).toContainText("指定目标全部达成");
  await expect.poll(()=>saved(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>saved(page)).toContain(11);
});
