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

const expanded=[[{"codes":["111","000","0111","1011"],"lengths":[30]}],[{"codes":["10","0101","110","0110"],"lengths":[41]}],[{"codes":["0","1011","1001","11"],"lengths":[32]}],[{"codes":["011","000","010","11"],"lengths":[25]}],[{"codes":["1000","11","101","0"],"lengths":[12]}],[{"codes":["11","10","00","011"],"lengths":[22]}],[{"codes":["1","010","001","0001"],"lengths":[35]}],[{"codes":["1101","0","101","111"],"lengths":[38]}],[{"codes":["01","0011","101","111"],"lengths":[35]}],[{"codes":["0010","11","101","01"],"lengths":[47]}],[{"codes":["001","11","10","0110"],"lengths":[19]}],[{"codes":["10","01","0010","11"],"lengths":[40]}],[{"codes":["1111","101","100","00"],"lengths":[34]}],[{"codes":["101","100","00","01"],"lengths":[24]}],[{"codes":["1","0111","0100","0010"],"lengths":[43]}],[{"codes":["0","11","100","1011"],"lengths":[37]}],[{"codes":["0000","10","01","111","1100"],"lengths":[47]}],[{"codes":["0110","111","010","1100","00"],"lengths":[43]}],[{"codes":["1000","11","1010","000","01"],"lengths":[31]}],[{"codes":["0000","0101","101","0100","110"],"lengths":[43]}],[{"codes":["0100","100","00","1010","11"],"lengths":[45]}],[{"codes":["0110","000","10","0011","010"],"lengths":[55]}],[{"codes":["1111","01","100","000","101"],"lengths":[39]}],[{"codes":["00","101","01","1100","111"],"lengths":[51]}],[{"codes":["0101","0110","00","10","11"],"lengths":[42]}],[{"codes":["11","0010","1001","011","000"],"lengths":[37]}],[{"codes":["011","0100","1","00","0101"],"lengths":[34]}],[{"codes":["010","0110","001","1","0111"],"lengths":[29]}],[{"codes":["001","1111","0110","10","0101"],"lengths":[57]}],[{"codes":["110","011","0100","00","1011"],"lengths":[51]}],[{"codes":["0111","111","1010","0010","1000"],"lengths":[45]}],[{"codes":["011","10","1101","010","000"],"lengths":[30]}],[{"codes":["111","00","1010","110","01"],"lengths":[37]}],[{"codes":["111","0100","10","00","0111"],"lengths":[44]}],[{"codes":["111","010","011","10","001"],"lengths":[32]}],[{"codes":["111","000","01","1010","1011"],"lengths":[36]}],[{"codes":["000","1000","1110","011"],"lengths":[51,38]}],[{"codes":["11","000","001","1011"],"lengths":[50,21]}],[{"codes":["1010","0","111","100"],"lengths":[23,22]}],[{"codes":["0001","10","001","011"],"lengths":[41,34]}],[{"codes":["001","100","0101","000"],"lengths":[35,48]}],[{"codes":["0001","111","10","010"],"lengths":[38,33]}],[{"codes":["011","000","110","10"],"lengths":[35,32]}],[{"codes":["00","1001","1101","01"],"lengths":[36,16]}],[{"codes":["0100","1111","011","100"],"lengths":[53,43]}],[{"codes":["11","0111","1001","001"],"lengths":[49,40]}],[{"codes":["010","1111","0001","10"],"lengths":[34,39]}],[{"codes":["1111","00","100","010"],"lengths":[43,42]}],[{"codes":["0011","1001","010","111"],"lengths":[55,48]}],[{"codes":["10","000","0101","11"],"lengths":[32,21]}],[{"codes":["11","10","0110","0101"],"lengths":[40,40]}],[{"codes":["000","111","0111","100"],"lengths":[37,26]}],[{"codes":["0100","10","0111","0110"],"lengths":[36,48]}],[{"codes":["110","011","0011","1110"],"lengths":[45,59]}],[{"codes":["10","0110","001","0100"],"lengths":[35,34]}],[{"codes":["01","1100","0001","10"],"lengths":[42,24]}],[{"codes":["011","000","010","110","10"],"lengths":[42,63]},{"codes":["011","000","010","1101","10"],"lengths":[45,68]}],[{"codes":["1010","0","111","1100","100"],"lengths":[38,45]},{"codes":["1110","010","10","000","110"],"lengths":[43,49]}],[{"codes":["1001","01","00","101","11"],"lengths":[41,48]},{"codes":["1011","01","00","1001","11"],"lengths":[44,52]}],[{"codes":["010","100","00","1011","11"],"lengths":[38,27]},{"codes":["1100","01","00","10","1110"],"lengths":[34,26]}],[{"codes":["01","10","00","110","1111"],"lengths":[52,38]},{"codes":["01","110","00","101","1111"],"lengths":[57,41]}],[{"codes":["0001","11","0000","001","101"],"lengths":[50,49]},{"codes":["0001","11","0000","001","1000"],"lengths":[53,51]}],[{"codes":["00","1111","110","100","01"],"lengths":[45,39]},{"codes":["00","1111","110","1110","01"],"lengths":[49,42]}],[{"codes":["000","001","1000","011","11"],"lengths":[33,43]},{"codes":["0100","1","0111","00","0110"],"lengths":[35,44]}],[{"codes":["01","1101","10","0000","111"],"lengths":[37,41]},{"codes":["01","1101","101","0000","111"],"lengths":[38,44]}],[{"codes":["11","10","010","0000","011"],"lengths":[39,42]},{"codes":["11","10","010","0000","0010"],"lengths":[41,47]}],[{"codes":["010","001","101","11","011"],"lengths":[27,51]},{"codes":["010","001","101","11","1000"],"lengths":[29,54]}],[{"codes":["1111","000","01","100","110"],"lengths":[44,25]},{"codes":["1111","1010","01","100","110"],"lengths":[46,26]}],[{"codes":["110","0111","10","000","001"],"lengths":[37,48]},{"codes":["110","0111","10","000","0101"],"lengths":[39,52]}],[{"codes":["10","0010","011","000","11"],"lengths":[57,28]},{"codes":["1001","11","011","00","101"],"lengths":[55,28]}],[{"codes":["011","010","1101","111","10"],"lengths":[38,54]},{"codes":["0111","010","1101","111","10"],"lengths":[43,57]}],[{"codes":["0010","010","10","000","11"],"lengths":[50,41]},{"codes":["0010","010","10","000","111"],"lengths":[54,43]}],[{"codes":["0010","1","000","0100","0111"],"lengths":[46,38]}],[{"codes":["001","010","10","11","0001"],"lengths":[34,28]}],[{"codes":["111","01","001","1100","1001"],"lengths":[36,33]}],[{"codes":["1001","010","001","11","1011"],"lengths":[40,41]}],[{"codes":["10","110","0111","0100","00"],"lengths":[49,38]}],[{"codes":["0000","10","001","110","01"],"lengths":[52,40]}],[{"codes":["000","0011","10","1101","01"],"lengths":[29,40]}],[{"codes":["1100","10","010","0110","001"],"lengths":[35,45]}],[{"codes":["0101","00","100","0100","011"],"lengths":[49,31]}],[{"codes":["111","101","01","110","1000"],"lengths":[63,41]}],[{"codes":["0100","0110","0101","1","00"],"lengths":[56,36]}],[{"codes":["0011","11","01","0001","101"],"lengths":[53,46]}],[{"codes":["1100","101","00","01","1000"],"lengths":[50,43]}],[{"codes":["1111","101","00","110","011"],"lengths":[50,55]}],[{"codes":["1000","011","111","110","00"],"lengths":[57,38]}],[{"codes":["111","1100","10","010","001"],"lengths":[44,34]}]];
for(let start=0;start<88;start+=6)test("Send expanded codebooks "+(start+13)+"–"+(Math.min(start+6,88)+12),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let j=start;j<Math.min(start+6,88);j++){
    const i=j+12,{codes,lengths}=expanded[j][0];
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","code-tree-"+(i+1));
    await pick(page,isMobile,codes);
    await bits(page,lengths);
    await expect(root(page)).toHaveAttribute("data-conflicts","0");
    expect(await done(page)).not.toContain(i);
    await hit(page,isMobile,"发送电报");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});
test("Previous completion index and next-level button; a short prefix still fails",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await pick(page,isMobile,answers[11][0]);
  await hit(page,isMobile,"发送电报");
  await expect.poll(()=>done(page)).toEqual([11]);
  const next=page.getByRole("button",{name:"下一关",exact:true});
  await (isMobile?next.tap():next.press("Enter"));
  await expect(root(page)).toHaveAttribute("data-board","code-tree-13");
  await pick(page,isMobile,["0","000","0000","1"]);
  await bits(page,[23]);
  await expect(root(page).locator(".ct-clashes")).toContainText("B＝000 是 C＝0000 的开头");
  await hit(page,isMobile,"发送电报");
  await expect(status(page)).toContainText("码表有冲突");
  await expect.poll(()=>done(page)).toEqual([11]);
  await pick(page,isMobile,["111","000","0111","1011"]);
  await bits(page,[30]);
  await hit(page,isMobile,"发送电报");
  await expect.poll(()=>done(page)).toEqual([11,12]);
  await page.reload();
  await expect.poll(()=>done(page)).toEqual([11,12]);
});
test("Single budget failure, undo, and two valid solutions at different sizes",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,28);
  await pick(page,isMobile,["0000","101","01","111","1001"]);
  await bits(page,[48]);
  await expect(root(page)).toHaveAttribute("data-conflicts","0");
  await hit(page,isMobile,"发送电报");
  await expect(status(page)).toHaveText("甲信超出 1 位。");
  await expect(button(page,"E 选 1001")).toHaveAttribute("aria-pressed","true");
  const undo=page.getByRole("button",{name:"撤销",exact:true});
  await (isMobile?undo.tap():undo.press("Enter"));
  await expect(button(page,"E 选 1001")).toHaveAttribute("aria-pressed","false");
  await pick(page,isMobile,["0000","10","01","111","1100"]);
  await bits(page,[47]);
  await hit(page,isMobile,"发送电报");
  await expect.poll(()=>done(page)).toContain(28);
  await chooseLevel(page,68);
  for(const [j,{codes,lengths}] of expanded[56].entries()){
    await pick(page,isMobile,codes);
    await bits(page,lengths);
    if(isMobile&&j===0)for(const width of [360,390]){
      await page.setViewportSize({width,height:844});
      const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
      expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const strings=await root(page).locator(".ct-message").allTextContents();
      expect(Math.max(...strings.map(s=>s.length))).toBe(22);
      await expect(root(page).locator(".ct-leaf")).toHaveCount(5);
      await root(page).locator(".ct-panel").screenshot({path:info.outputPath("code100-"+width+".png"),animations:"disabled"});
    }
    await hit(page,isMobile,"发送电报");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(68);
    const restart=page.getByRole("button",{name:"重来",exact:true});
    await (isMobile?restart.tap():restart.press("Enter"));
  }
});
test("Two independent one-bit final rejections, and explicit success",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  await pick(page,isMobile,["11","00","1","010","1"]);
  await bits(page,[28,22]);
  await hit(page,isMobile,"发送电报");
  await expect(status(page)).toContainText("码表有冲突");
  for(const [codes,lengths,message] of [
    [["0101","00","100","1011","11"],[45,33],"甲信"],
    [["111","00","0100","110","1000"],[42,35],"乙信"],
  ] as const){
    await pick(page,isMobile,codes);
    await bits(page,lengths);
    await expect(root(page)).toHaveAttribute("data-conflicts","0");
    await hit(page,isMobile,"发送电报");
    await expect(status(page)).toHaveText(message+"超出 1 位。");
    expect(await done(page)).not.toContain(99);
  }
  await pick(page,isMobile,["111","1100","10","010","001"]);
  await bits(page,[44,34]);
  expect(await done(page)).not.toContain(99);
  await hit(page,isMobile,"发送电报");
  await expect.poll(()=>done(page)).toContain(99);
});
