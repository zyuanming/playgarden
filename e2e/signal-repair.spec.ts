import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="信号修补站";
const root=(p:Page)=>p.locator(".signal-repair");
const by=(p:Page,name:string|RegExp)=>root(p).getByRole("button",{name,exact:typeof name==="string"});
const activate=(p:Page,m:boolean,name:string|RegExp)=>m?by(p,name).tap():by(p,name).press("Enter");
const frame=(p:Page,m:boolean,i:number)=>activate(p,m,new RegExp("^信号帧 "+(i+1)+" "));
const completed=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["signal-repair"]??[],STORAGE_KEY);
const status=(p:Page)=>root(p).locator(".sr-status");
const result=(p:Page)=>root(p).locator(".sr-result");
const answers=[[{"action":"keep","payload":"1010","rows":[0,0,0,0]}],[{"action":1,"payload":"1001","rows":[1,0,0,1]}],[{"action":3,"payload":"1101","rows":[1,1,0,1]}],[{"action":6,"payload":"0110","rows":[0,1,1,1]}],[{"action":7,"payload":"0011","rows":[1,1,1,1]}],[{"action":8,"payload":"1011","rows":[0,0,0,1]}],[{"action":"resend","payload":null,"rows":[1,1,1,0]}],[{"action":"resend","payload":null,"rows":[1,1,0,0]}],[{"action":2,"payload":"0001","rows":[0,1,0,1]},{"action":4,"payload":"1010","rows":[0,0,1,1]}],[{"action":5,"payload":"1000","rows":[1,0,1,1]},{"action":"resend","payload":null,"rows":[1,0,1,0]}],[{"action":"keep","payload":"1100","rows":[0,0,0,0]},{"action":"resend","payload":null,"rows":[0,0,1,0]}],[{"action":6,"payload":"1111","rows":[0,1,1,1]},{"action":"resend","payload":null,"rows":[0,1,1,0]}]] as const;
const name=(action:number|string)=>action==="keep"?"原样交付":action==="resend"?"请重发":"翻第 "+action+" 位";

for(const start of [0,4,8])test("Work the radio shifts "+(start+1)+"–"+(start+4),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+4;i++){
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","signal-repair-"+String(i+1).padStart(2,"0"));
    await expect(by(page,"提交处理")).toBeDisabled();
    for(const [j,a] of answers[i].entries()){
      if(j)await frame(page,isMobile,j);
      const odd=await root(page).locator(".sr-probes button").evaluateAll(nodes=>nodes.map(x=>Number(x.getAttribute("data-odd")==="true")));
      expect(odd).toEqual(a.rows);
      await activate(page,isMobile,name(a.action));
    }
    expect(await completed(page)).not.toContain(i);
    await activate(page,isMobile,"提交处理");
    await expect(root(page)).toHaveAttribute("data-won","true");
    for(const [j,a] of answers[i].entries()){
      if(answers[i].length>1)await frame(page,isMobile,j);
      await expect(result(page)).toHaveAttribute("data-action",String(a.action));
      if(a.payload===null) await expect(result(page).locator("output")).toHaveCount(0);
      else await expect(result(page).locator("output")).toHaveText(a.payload);
      if(typeof a.action==="number"){
        await expect(result(page).locator('[data-repaired="true"] small')).toHaveText(String(a.action));
        await expect(result(page).locator("p").first()).toContainText("→");
      }
    }
    await expect.poll(()=>completed(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});

test("Reject misleading choices, preserve decisions and show the exact change",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,6);
  await activate(page,isMobile,"翻第 7 位");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("不正确");
  await expect(result(page)).toHaveCount(0);
  await chooseLevel(page,10);
  await activate(page,isMobile,"原样交付");
  await frame(page,isMobile,1);
  await activate(page,isMobile,"原样交付");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("第 2 帧处理不正确");
  await chooseLevel(page,11);
  if(!isMobile){
    await by(page,/^信号帧 1 /).focus();
    await page.keyboard.press("Tab");
    await expect(by(page,/^信号帧 2 /)).toBeFocused();
  }
  await activate(page,isMobile,/^校验 2 /);
  expect(await root(page).locator('.sr-display [data-probe="true"] small').allTextContents()).toEqual(["2","3","6","7"]);
  await activate(page,isMobile,"请重发");
  await frame(page,isMobile,1);
  await activate(page,isMobile,"翻第 6 位");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("第 1 帧处理不正确");
  await activate(page,isMobile,"翻第 6 位");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("第 2 帧处理不正确");
  await activate(page,isMobile,"请重发");
  const undo=page.getByRole("button",{name:"撤销",exact:true});
  await (isMobile?undo.tap():undo.press("Enter"));
  await expect(by(page,"翻第 6 位")).toHaveAttribute("aria-pressed","true");
  const reset=page.getByRole("button",{name:"重来",exact:true});
  await (isMobile?reset.tap():reset.press("Enter"));
  await expect(by(page,"提交处理")).toBeDisabled();
  await activate(page,isMobile,"翻第 6 位");
  await frame(page,isMobile,1);
  await expect(by(page,"提交处理")).toBeDisabled();
  await activate(page,isMobile,"请重发");
  expect(await completed(page)).not.toContain(11);
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    await root(page).locator(".sr-panel").screenshot({path:info.outputPath("input-"+width+".png"),animations:"disabled"});
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  await activate(page,isMobile,"提交处理");
  await expect(result(page)).toContainText("不猜测数据");
  await expect(result(page).locator("output")).toHaveCount(0);
  await frame(page,isMobile,0);
  await expect(result(page)).toContainText("翻第 6 位 · 0 → 1");
  await expect(result(page).locator("output")).toHaveText("1111");
  const bit=result(page).locator('[data-repaired="true"]');
  await expect(bit).toHaveCSS("animation-name","none");
  if(isMobile)await root(page).locator(".sr-panel").screenshot({path:info.outputPath("output-390.png"),animations:"disabled"});
  await expect.poll(()=>completed(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>completed(page)).toContain(11);
});

const expanded=[[{"action":1,"payload":"0011","rows":[1,0,0,1]}],[{"action":4,"payload":"1011","rows":[0,0,1,1]}],[{"action":3,"payload":"1110","rows":[1,1,0,1]}],[{"action":7,"payload":"0010","rows":[1,1,1,1]}],[{"action":2,"payload":"1111","rows":[0,1,0,1]}],[{"action":6,"payload":"0001","rows":[0,1,1,1]}],[{"action":5,"payload":"1100","rows":[1,0,1,1]}],[{"action":8,"payload":"0110","rows":[0,0,0,1]}],[{"action":1,"payload":"1110","rows":[1,0,0,1]}],[{"action":4,"payload":"1111","rows":[0,0,1,1]}],[{"action":3,"payload":"0011","rows":[1,1,0,1]}],[{"action":7,"payload":"0101","rows":[1,1,1,1]}],[{"action":2,"payload":"0011","rows":[0,1,0,1]}],[{"action":6,"payload":"0011","rows":[0,1,1,1]}],[{"action":5,"payload":"0011","rows":[1,0,1,1]}],[{"action":8,"payload":"1110","rows":[0,0,0,1]}],[{"action":"resend","payload":null,"rows":[0,0,1,0]},{"action":"keep","payload":"0001","rows":[0,0,0,0]}],[{"action":2,"payload":"0000","rows":[0,1,0,1]},{"action":6,"payload":"1110","rows":[0,1,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":"resend","payload":null,"rows":[1,0,1,0]}],[{"action":8,"payload":"0010","rows":[0,0,0,1]},{"action":7,"payload":"1010","rows":[1,1,1,1]}],[{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":"resend","payload":null,"rows":[1,0,0,0]}],[{"action":1,"payload":"0001","rows":[1,0,0,1]},{"action":2,"payload":"0100","rows":[0,1,0,1]}],[{"action":"resend","payload":null,"rows":[1,1,1,0]},{"action":"keep","payload":"0110","rows":[0,0,0,0]}],[{"action":5,"payload":"0101","rows":[1,0,1,1]},{"action":4,"payload":"1100","rows":[0,0,1,1]}],[{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":"resend","payload":null,"rows":[1,1,0,0]}],[{"action":4,"payload":"0010","rows":[0,0,1,1]},{"action":5,"payload":"1111","rows":[1,0,1,1]}],[{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":"keep","payload":"1000","rows":[0,0,0,0]}],[{"action":1,"payload":"0111","rows":[1,0,0,1]},{"action":4,"payload":"0101","rows":[0,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":"resend","payload":null,"rows":[1,1,0,0]}],[{"action":2,"payload":"1100","rows":[0,1,0,1]},{"action":4,"payload":"1110","rows":[0,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,0,0]},{"action":"resend","payload":null,"rows":[1,0,0,0]}],[{"action":1,"payload":"0000","rows":[1,0,0,1]},{"action":7,"payload":"1001","rows":[1,1,1,1]}],[{"action":"keep","payload":"0000","rows":[0,0,0,0]},{"action":"resend","payload":null,"rows":[1,0,0,0]}],[{"action":3,"payload":"0000","rows":[1,1,0,1]},{"action":8,"payload":"1111","rows":[0,0,0,1]}],[{"action":"resend","payload":null,"rows":[0,1,0,0]},{"action":"resend","payload":null,"rows":[1,0,0,0]}],[{"action":5,"payload":"0100","rows":[1,0,1,1]},{"action":2,"payload":"0010","rows":[0,1,0,1]}],[{"action":8,"payload":"0101","rows":[0,0,0,1]},{"action":"keep","payload":"0101","rows":[0,0,0,0]}],[{"action":1,"payload":"0110","rows":[1,0,0,1]},{"action":"resend","payload":null,"rows":[1,0,0,0]}],[{"action":"resend","payload":null,"rows":[0,1,0,0]},{"action":2,"payload":"1000","rows":[0,1,0,1]}],[{"action":3,"payload":"1100","rows":[1,1,0,1]},{"action":"resend","payload":null,"rows":[1,1,0,0]}],[{"action":"resend","payload":null,"rows":[0,0,1,0]},{"action":4,"payload":"0111","rows":[0,0,1,1]}],[{"action":"keep","payload":"1001","rows":[0,0,0,0]},{"action":8,"payload":"1001","rows":[0,0,0,1]}],[{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":5,"payload":"1011","rows":[1,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":6,"payload":"0000","rows":[0,1,1,1]}],[{"action":7,"payload":"1111","rows":[1,1,1,1]},{"action":"resend","payload":null,"rows":[1,1,1,0]}],[{"action":3,"payload":"0111","rows":[1,1,0,1]},{"action":"resend","payload":null,"rows":[1,1,0,0]}],[{"action":8,"payload":"0111","rows":[0,0,0,1]},{"action":"keep","payload":"0111","rows":[0,0,0,0]}],[{"action":"resend","payload":null,"rows":[1,1,1,0]},{"action":7,"payload":"0001","rows":[1,1,1,1]}],[{"action":5,"payload":"1010","rows":[1,0,1,1]},{"action":"resend","payload":null,"rows":[1,0,1,0]}],[{"action":"resend","payload":null,"rows":[0,1,0,0]},{"action":2,"payload":"0111","rows":[0,1,0,1]}],[{"action":4,"payload":"0100","rows":[0,0,1,1]},{"action":"resend","payload":null,"rows":[0,0,1,0]}],[{"action":"keep","payload":"0100","rows":[0,0,0,0]},{"action":8,"payload":"0100","rows":[0,0,0,1]}],[{"action":"resend","payload":null,"rows":[1,1,0,0]},{"action":3,"payload":"1111","rows":[1,1,0,1]}],[{"action":"resend","payload":null,"rows":[1,0,0,0]},{"action":1,"payload":"1101","rows":[1,0,0,1]}],[{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":5,"payload":"0010","rows":[1,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":6,"payload":"1101","rows":[0,1,1,1]}],[{"action":6,"payload":"0100","rows":[0,1,1,1]},{"action":5,"payload":"1101","rows":[1,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,0,0]},{"action":4,"payload":"0011","rows":[0,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":3,"payload":"1000","rows":[1,1,0,1]}],[{"action":2,"payload":"1010","rows":[0,1,0,1]},{"action":4,"payload":"0000","rows":[0,0,1,1]}],[{"action":3,"payload":"0100","rows":[1,1,0,1]},{"action":6,"payload":"1011","rows":[0,1,1,1]}],[{"action":4,"payload":"1000","rows":[0,0,1,1]},{"action":"resend","payload":null,"rows":[1,0,0,0]}],[{"action":6,"payload":"1001","rows":[0,1,1,1]},{"action":"resend","payload":null,"rows":[1,0,1,0]}],[{"action":2,"payload":"1101","rows":[0,1,0,1]},{"action":1,"payload":"1100","rows":[1,0,0,1]}],[{"action":3,"payload":"0110","rows":[1,1,0,1]},{"action":6,"payload":"1000","rows":[0,1,1,1]}],[{"action":1,"payload":"1111","rows":[1,0,0,1]},{"action":"resend","payload":null,"rows":[0,1,0,0]}],[{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":3,"payload":"0101","rows":[1,1,0,1]}],[{"action":4,"payload":"1001","rows":[0,0,1,1]},{"action":1,"payload":"1011","rows":[1,0,0,1]}],[{"action":5,"payload":"0000","rows":[1,0,1,1]},{"action":3,"payload":"0010","rows":[1,1,0,1]}],[{"action":1,"payload":"1010","rows":[1,0,0,1]},{"action":"resend","payload":null,"rows":[0,0,1,0]}],[{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":3,"payload":"1011","rows":[1,1,0,1]}],[{"action":1,"payload":"0100","rows":[1,0,0,1]},{"action":4,"payload":"0110","rows":[0,0,1,1]}],[{"action":7,"payload":"0000","rows":[1,1,1,1]},{"action":"resend","payload":null,"rows":[1,1,1,0]},{"action":"keep","payload":"1101","rows":[0,0,0,0]}],[{"action":"resend","payload":null,"rows":[0,1,0,0]},{"action":8,"payload":"0011","rows":[0,0,0,1]},{"action":5,"payload":"0110","rows":[1,0,1,1]}],[{"action":"resend","payload":null,"rows":[1,1,0,0]},{"action":6,"payload":"1100","rows":[0,1,1,1]},{"action":3,"payload":"1010","rows":[1,1,0,1]}],[{"action":"resend","payload":null,"rows":[1,0,0,0]},{"action":7,"payload":"0111","rows":[1,1,1,1]},{"action":2,"payload":"0110","rows":[0,1,0,1]}],[{"action":7,"payload":"0110","rows":[1,1,1,1]},{"action":"keep","payload":"1011","rows":[0,0,0,0]},{"action":"resend","payload":null,"rows":[1,0,1,0]}],[{"action":6,"payload":"1010","rows":[0,1,1,1]},{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":8,"payload":"1100","rows":[0,0,0,1]}],[{"action":7,"payload":"1110","rows":[1,1,1,1]},{"action":"resend","payload":null,"rows":[1,0,1,0]},{"action":5,"payload":"0111","rows":[1,0,1,1]}],[{"action":6,"payload":"0101","rows":[0,1,1,1]},{"action":"resend","payload":null,"rows":[1,1,0,0]},{"action":2,"payload":"1001","rows":[0,1,0,1]}],[{"action":"keep","payload":"1110","rows":[0,0,0,0]},{"action":"resend","payload":null,"rows":[1,1,0,0]},{"action":5,"payload":"1110","rows":[1,0,1,1]}],[{"action":8,"payload":"0001","rows":[0,0,0,1]},{"action":7,"payload":"1000","rows":[1,1,1,1]},{"action":"resend","payload":null,"rows":[0,1,0,0]}],[{"action":"resend","payload":null,"rows":[1,1,1,0]},{"action":7,"payload":"1101","rows":[1,1,1,1]},{"action":3,"payload":"1001","rows":[1,1,0,1]}],[{"action":4,"payload":"1101","rows":[0,0,1,1]},{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":5,"payload":"0001","rows":[1,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,1,1,0]},{"action":"keep","payload":"0011","rows":[0,0,0,0]},{"action":5,"payload":"1001","rows":[1,0,1,1]}],[{"action":"resend","payload":null,"rows":[0,0,1,0]},{"action":8,"payload":"1000","rows":[0,0,0,1]},{"action":7,"payload":"1100","rows":[1,1,1,1]}],[{"action":3,"payload":"0001","rows":[1,1,0,1]},{"action":7,"payload":"0100","rows":[1,1,1,1]},{"action":"resend","payload":null,"rows":[1,1,0,0]}],[{"action":8,"payload":"0000","rows":[0,0,0,1]},{"action":7,"payload":"1011","rows":[1,1,1,1]},{"action":"resend","payload":null,"rows":[1,1,1,0]}]] as const;

for(let start=0;start<88;start+=6)test("Complete expanded radio shifts "+(start+13)+"–"+(Math.min(start+6,88)+12),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let j=start;j<Math.min(start+6,88);j++){
    const i=j+12;
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","signal-repair-"+(i+1));
    for(const [k,a] of expanded[j].entries()){
      if(k)await frame(page,isMobile,k);
      await expect(by(page,"提交处理")).toBeDisabled();
      const classed=await root(page).locator(".sr-probes button").evaluateAll(nodes=>nodes.map(x=>Number(x.getAttribute("data-odd")==="true")));
      expect(classed).toEqual(a.rows);
      await activate(page,isMobile,name(a.action));
    }
    expect(await completed(page)).not.toContain(i);
    await activate(page,isMobile,"提交处理");
    await expect(root(page)).toHaveAttribute("data-won","true");
    for(const [k,a] of expanded[j].entries()){
      if(expanded[j].length>1)await frame(page,isMobile,k);
      await expect(result(page)).toHaveAttribute("data-action",String(a.action));
      if(a.payload===null) await expect(result(page).locator("output")).toHaveCount(0);
      else await expect(result(page).locator("output")).toHaveText(a.payload);
      if(typeof a.action==="number")await expect(result(page).locator('[data-repaired="true"] small')).toHaveText(String(a.action));
    }
    await expect.poll(()=>completed(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});

const menu=(page:Page,mobile:boolean,label:string)=>{
  const button=page.getByRole("button",{name:label,exact:true});
  return mobile?button.tap():button.press("Enter");
};
test("Advance from the old campaign and retain both completion entries", async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await activate(page,isMobile,"翻第 6 位");
  await frame(page,isMobile,1);
  await activate(page,isMobile,"请重发");
  await activate(page,isMobile,"提交处理");
  await menu(page,isMobile,"下一关");
  await expect(root(page)).toHaveAttribute("data-board","signal-repair-13");
  await activate(page,isMobile,"原样交付");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("第 1 帧处理不正确");
  await activate(page,isMobile,"翻第 1 位");
  await activate(page,isMobile,"提交处理");
  await expect(result(page)).toContainText("翻第 1 位 · 0 → 1");
  await expect(result(page).locator("output")).toHaveText("0011");
  await page.reload();
  await expect.poll(()=>completed(page)).toEqual([11,12]);
});

test("Compare overall parity and different groups with equal warning counts",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,28);
  await activate(page,isMobile,"请重发");
  await frame(page,isMobile,1);
  await activate(page,isMobile,"原样交付");
  await activate(page,isMobile,"提交处理");
  await expect(result(page).locator("output")).toHaveText("0001");
  await frame(page,isMobile,0);
  await expect(result(page).locator("output")).toHaveCount(0);
  await chooseLevel(page,49);
  await activate(page,isMobile,"翻第 1 位");
  await frame(page,isMobile,1);
  await activate(page,isMobile,"翻第 1 位");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("第 2 帧处理不正确");
  await activate(page,isMobile,"请重发");
  await activate(page,isMobile,"提交处理");
  await expect(result(page).locator("output")).toHaveCount(0);
  await frame(page,isMobile,0);
  await expect(result(page).locator("output")).toHaveText("0110");
  await chooseLevel(page,68);
  const localWarnings=root(page).locator('.sr-probes button[data-odd="true"]:not(:last-child)');
  await expect(localWarnings).toHaveCount(2);
  await activate(page,isMobile,"翻第 5 位");
  await frame(page,isMobile,1);
  await expect(localWarnings).toHaveCount(2);
  await activate(page,isMobile,"翻第 6 位");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("第 1 帧处理不正确");
  await menu(page,isMobile,"撤销");
  await expect(by(page,/^信号帧 2 /)).toHaveAttribute("aria-pressed","true");
  await expect(by(page,"翻第 6 位")).toHaveAttribute("aria-pressed","false");
  await activate(page,isMobile,"翻第 5 位");
  await frame(page,isMobile,0);
  await activate(page,isMobile,"翻第 6 位");
  await activate(page,isMobile,"提交处理");
  await expect(root(page)).toHaveAttribute("data-won","true");
});

test("Three-frame handoff: visible picker, unique outcomes and explicit submission",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  const tabs=root(page).locator(".sr-frames button");
  await expect(tabs).toHaveCount(3);
  if(!isMobile){
    await tabs.nth(0).focus();
    await page.keyboard.press("Tab");
    await expect(tabs.nth(1)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(tabs.nth(2)).toBeFocused();
  }
  await activate(page,isMobile,"翻第 8 位");
  await frame(page,isMobile,1);
  const prefix=await root(page).locator(".sr-display .sr-bit strong").allTextContents();
  await activate(page,isMobile,"翻第 7 位");
  await expect(by(page,"提交处理")).toBeDisabled();
  await frame(page,isMobile,2);
  const third=await root(page).locator(".sr-display .sr-bit strong").allTextContents();
  expect(prefix.slice(0,7)).toEqual(third.slice(0,7));
  expect(prefix[7]).not.toBe(third[7]);
  await activate(page,isMobile,"翻第 7 位");
  await activate(page,isMobile,"提交处理");
  await expect(status(page)).toContainText("第 3 帧处理不正确");
  expect(await completed(page)).not.toContain(99);
  await activate(page,isMobile,"请重发");
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const boxes=await tabs.evaluateAll(nodes=>nodes.map(n=>{
      const r=n.getBoundingClientRect();
      return {w:r.width,h:r.height,y:r.y,fit:n.scrollWidth<=n.clientWidth};
    }));
    expect(boxes.every(b=>b.w>=44&&b.h>=44&&b.fit&&b.y===boxes[0].y)).toBe(true);
    await root(page).locator(".sr-panel").screenshot({path:info.outputPath("three-frames-"+width+".png"),animations:"disabled"});
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  await activate(page,isMobile,"提交处理");
  await expect(result(page).locator("output")).toHaveCount(0);
  await expect(result(page)).toContainText("不猜测数据");
  await frame(page,isMobile,0);
  await expect(result(page).locator("output")).toHaveText("0000");
  await expect(result(page).locator('[data-repaired="true"] small')).toHaveText("8");
  await frame(page,isMobile,1);
  await expect(result(page).locator("output")).toHaveText("1011");
  await expect(result(page).locator('[data-repaired="true"] small')).toHaveText("7");
  if(isMobile)await root(page).locator(".sr-panel").screenshot({path:info.outputPath("three-frames-output.png"),animations:"disabled"});
  await expect.poll(()=>completed(page)).toContain(99);
});
