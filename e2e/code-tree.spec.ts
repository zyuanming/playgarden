import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="码树工坊", letters="ABCDE";
const root=(p:Page)=>p.locator(".code-tree");
const button=(p:Page,name:string)=>root(p).getByRole("button",{name,exact:true});
const hit=(p:Page,m:boolean,name:string)=>m?button(p,name).tap():button(p,name).press("Enter");
const status=(p:Page)=>p.locator(".ct-status");
const done=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["code-tree"]??[],STORAGE_KEY);
const answers=[[["0","1"]],[["0","10","11"]],[["0","10","11"]],[["0","10","110","111"]],[["0","10","11"],["1","00","01"]],[["111","10","0","110"]],[["110","111","0","10"]],[["1111","0","10","1110","110"]],[["00","010","10","1110","110"],["1111","0","10","1110","110"]],[["00","10","01","110","111"]],[["0","1110","110","1111","10"],["11","0001","010","100","011"]],[["1110","110","1111","10","0"]]];
const lengths=[[[4]],[[6]],[[8]],[[16]],[[10],[10]],[[24,18]],[[22,24]],[[16,38]],[[33,27],[37,29]],[[29,25]],[[35,33],[35,30]],[[35,41]]];
async function pick(p:Page,m:boolean,codes:readonly string[]){
  for(const [i,code] of codes.entries()){
    const name=letters[i]+" 选 "+code;
    if(await button(p,name).getAttribute("aria-pressed")!=="true") await hit(p,m,name);
  }
}
async function bits(p:Page,used:readonly number[]){
  await expect(root(p).locator(".ct-mail")).toHaveCount(used.length);
  for(const [i,n] of used.entries()) await expect(root(p).locator(".ct-mail").nth(i)).toHaveAttribute("data-bits",String(n));
}
for(let start=0;start<12;start+=3) test("Send codebooks for levels "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+3;i++){
    for(let j=0;j<answers[i].length;j++){
      await chooseLevel(page,i);
      if(j){
        await chooseLevel(page,(i+1)%12);
        await chooseLevel(page,i);
      }
      await expect(root(page)).toHaveAttribute("data-board","code-tree-"+String(i+1).padStart(2,"0"));
      await pick(page,isMobile,answers[i][j]);
      await bits(page,lengths[i][j]);
      await expect(root(page)).toHaveAttribute("data-conflicts","0");
      await expect(root(page)).toHaveAttribute("data-won","false");
      if(j===0) expect(await done(page)).not.toContain(i);
      await hit(page,isMobile,"发送电报");
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>done(page)).toContain(i);
    }
  }
  expect(errors).toEqual([]);
});
test("A short prefix and a duplicate both block sending; undo restores the card",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,0);
  await bits(page,[6]);
  await expect(root(page).locator(".ct-clashes")).toContainText("A＝0 是 B＝00 的开头");
  await hit(page,isMobile,"发送电报");
  await expect(status(page)).toContainText("码表有冲突");
  expect(await done(page)).not.toContain(0);
  await hit(page,isMobile,"B 选 1");
  await expect(root(page)).toHaveAttribute("data-conflicts","0");
  const undo=page.getByRole("button",{name:"撤销",exact:true});
  await (isMobile?undo.tap():undo.press("Enter"));
  await expect(button(page,"B 选 00")).toHaveAttribute("aria-pressed","true");
  await expect(root(page)).toHaveAttribute("data-conflicts","1");
  await chooseLevel(page,1);
  await pick(page,isMobile,["0","0","1"]);
  await expect(root(page).locator(".ct-clashes")).toContainText("A＝0 与 B＝0 重复");
  await expect(root(page).locator(".ct-row[data-conflict=true]")).toHaveCount(2);
  await hit(page,isMobile,"发送电报");
  expect(await done(page)).not.toContain(1);
  await pick(page,isMobile,["0","10","11"]);
  expect(await done(page)).not.toContain(1);
  await hit(page,isMobile,"发送电报");
  await expect.poll(()=>done(page)).toContain(1);
});
test("Final messages require a conflict-free tree and both budgets",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await pick(page,isMobile,["010","00","10","11","110"]);
  await bits(page,[32,33]);
  await expect(root(page).locator(".ct-clashes")).toContainText("D＝11 是 E＝110 的开头");
  await hit(page,isMobile,"发送电报");
  await expect(status(page)).toContainText("码表有冲突");
  expect(await done(page)).not.toContain(11);
  if(isMobile) for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await root(page).locator(".ct-panel").screenshot({path:info.outputPath("code-tree-"+width+".png"),animations:"disabled"});
  }
  for(const [codes,budget,msg] of [
    [["0100","0101","10","11","00"],[36,36],"甲信"],
    [["010","110","1111","10","00"],[35,42],"乙信"],
  ] as const){
    await pick(page,isMobile,codes);
    await bits(page,budget);
    await expect(root(page)).toHaveAttribute("data-conflicts","0");
    await hit(page,isMobile,"发送电报");
    await expect(status(page)).toHaveText(msg+"超出 1 位。");
    expect(await done(page)).not.toContain(11);
  }
  await pick(page,isMobile,["1110","110","1111","10","0"]);
  await bits(page,[35,41]);
  expect(await done(page)).not.toContain(11);
  await hit(page,isMobile,"发送电报");
  await expect.poll(()=>done(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>done(page)).toContain(11);
});
