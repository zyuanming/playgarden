import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="印带校勘";
const root=(p:Page)=>p.locator(".print-tape");
const track=(p:Page,i:number)=>p.locator(".pt-track").nth(i);
const op=(p:Page,code:string)=>p.locator('[data-op="'+code+'"]');
const status=(p:Page)=>p.locator(".pt-status");
const hit=(l:ReturnType<Page["locator"]>,m:boolean)=>m?l.tap():l.press("Enter");
const menu=(p:Page,m:boolean,label:string)=>hit(p.getByRole("button",{name:label,exact:true}),m);
const completion=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["print-tape"]??[],STORAGE_KEY);
async function play(p:Page,m:boolean,route:string){
  for(const code of route) await hit(op(p,code),m);
}
async function done(p:Page,level:number,route:string,cost:number){
  await expect(root(p)).toHaveAttribute("data-won","true");
  await expect(root(p)).toHaveAttribute("data-route",route);
  await expect(root(p)).toHaveAttribute("data-spent",String(cost));
  await expect(p.locator(".pt-track h4 span[data-next='']")).toHaveCount(2);
  await expect.poll(()=>completion(p)).toContain(level);
}
const routes=["KKDK","KIKK","KRKK","KDK","DKKKI","KSK","SS","DDKKS","DKIKK","DKKDKI","DSIKRK","IKKRSDKK"];
const costs=[1,1,1,1,2,1,2,3,2,4,8,8];
for(let start=0;start<12;start+=3) test("Align tapes "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+3;i++){
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","print-tape-"+String(i+1).padStart(2,"0"));
    expect(await completion(page)).not.toContain(i);
    await play(page,isMobile,routes[i]);
    await done(page,i,routes[i],costs[i]);
  }
  expect(errors).toEqual([]);
});
test("Alternate first stamp and correct handling of tape boundaries",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,3);
  for(const route of ["KDK","DKK"]){
    await play(page,isMobile,route);
    await done(page,3,route,1);
    await menu(page,isMobile,"重来");
  }
  await chooseLevel(page,4);
  await expect(op(page,"S")).toHaveCount(0);
  await play(page,isMobile,"R");
  await menu(page,isMobile,"提示");
  await expect(status(page)).toContainText("预算只剩 1 点");
  await menu(page,isMobile,"撤销");
  await play(page,isMobile,"DKKK");
  await expect(track(page,0)).toHaveAttribute("data-position","4");
  await expect(track(page,1)).toHaveAttribute("data-position","3");
  await expect(op(page,"D")).toBeDisabled();
  await expect(op(page,"R")).toBeDisabled();
  await expect(op(page,"K")).toBeDisabled();
  await play(page,isMobile,"I");
  await done(page,4,"DKKKI",2);
  await chooseLevel(page,0);
  await play(page,isMobile,"KKD");
  await expect(op(page,"K")).toBeEnabled();
  await play(page,isMobile,"K");
  await done(page,0,"KKDK",1);
  await menu(page,isMobile,"重来");
  await play(page,isMobile,"KKI");
  await expect(track(page,1)).toHaveAttribute("data-position","3");
  await expect(op(page,"I")).toBeDisabled();
  await expect(op(page,"K")).toBeDisabled();
  await expect(op(page,"D")).toBeEnabled();
  await expect(op(page,"D")).toHaveAttribute("data-affordable","false");
});
test("Constrained swaps and same-cost replacement alternatives",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,5);
  await expect(op(page,"S")).toBeDisabled();
  await play(page,isMobile,"K");
  await expect(op(page,"S")).toBeEnabled();
  await expect(op(page,"S")).toContainText("BC → CB");
  await play(page,isMobile,"R");
  await expect(op(page,"R")).toHaveAttribute("data-affordable","false");
  await play(page,isMobile,"R");
  await expect(root(page)).toHaveAttribute("data-route","KR");
  await expect(status(page)).toContainText("没有移动印带");
  await menu(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-spent","0");
  await play(page,isMobile,"SK");
  await done(page,5,"KSK",1);
  await chooseLevel(page,10);
  for(const route of ["DSIKRK","DSIKDIK"]){
    await play(page,isMobile,route);
    await done(page,10,route,8);
    await menu(page,isMobile,"重来");
  }
});
test("Finale: cheap opening fails and every budget-eight route wins",async({page,isMobile},info)=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  await chooseLevel(page,11);
  await expect(track(page,0).locator(".pt-stamp")).toHaveCount(8);
  await expect(track(page,1).locator(".pt-stamp")).toHaveCount(8);
  await play(page,isMobile,"D");
  await expect(root(page)).toHaveAttribute("data-spent","1");
  await menu(page,isMobile,"提示");
  await expect(status(page)).toContainText("余下印带至少需要 8 点。预算只剩 7 点");
  await play(page,isMobile,"DKIKIK");
  await expect(op(page,"R")).toHaveAttribute("data-affordable","false");
  await play(page,isMobile,"R");
  await expect(root(page)).toHaveAttribute("data-route","DDKIKIK");
  await expect(status(page)).toContainText("预算只剩 2 点；没有移动印带。");
  expect(await completion(page)).not.toContain(11);
  await menu(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-route","DDKIKI");
  await menu(page,isMobile,"重来");
  if(isMobile) for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await page.locator(".pt-tools button,.pt-stamp").evaluateAll(items=>items.map(x=>[x.clientWidth,x.scrollWidth,x.getBoundingClientRect().height,x.tagName] as const));
    expect(sizes.every(([a,b,h,tag])=>a>=b&&(tag!=="BUTTON"||h>=44))).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator(".pt-panel").screenshot({path:info.outputPath("print-"+width+".png"),animations:"disabled"});
  }
  for(const route of ["IKKRSDKK","IKKDISDKK","IKKIDSDKK"]){
    await play(page,isMobile,"I");
    await expect(root(page)).toHaveAttribute("data-spent","2");
    await expect(track(page,0).locator("[data-next]")).toHaveAttribute("data-next","B");
    await expect(track(page,1).locator("[data-next]")).toHaveAttribute("data-next","B");
    await play(page,isMobile,route.substring(1));
    await done(page,11,route,8);
    await menu(page,isMobile,"重来");
  }
  await page.reload();
  await expect.poll(()=>completion(page)).toContain(11);
  expect(errors).toEqual([]);
});
