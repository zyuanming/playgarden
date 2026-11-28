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

const expanded=[["IKKDD",3],["IKRKRK",3],["DKRKKIK",3],["RKDK",2],["IKRKK",2],["RRKR",3],["KDKR",2],["KIKRR",3],["KDKKIKR",3],["DKRKR",3],["IKRKR",3],["RRKRK",3],["DKRR",3],["RKIKKR",3],["IKKRKD",3],["RKKD",2],["KIKRR",3],["KRRR",3],["DKDKKI",3],["KIKKRR",3],["RKDKKI",3],["RKKD",2],["KISKKK",2],["KKKSD",2],["SKKKRK",3],["KKISK",2],["KKKKDS",2],["RKSK",3],["IKSKKKK",2],["KKDKKS",2],["SKKKR",3],["KKIKS",2],["DKSKKK",2],["KSKKR",3],["KKKSIK",2],["SDKKK",2],["KRKSK",3],["KKKKIKS",2],["KKSKKD",2],["RKSK",3],["KIKSK",2],["KKDS",2],["RKSKK",3],["KKKISKK",2],["IKDDDKKKII",9],["DKDKRKII",9],["RKDKRIKDD",9],["IKKDDDDKK",6],["DKDKDKKIKII",9],["RKIIKKDK",7],["IKDKRKDKI",9],["DKKIKRIKKD",9],["RKRKKD",5],["IKKIKDDKIKD",9],["DDDKKKII",8],["IKIKDKDKD",7],["IIIKKKDDD",9],["DDKDKKKI",7],["RIKKKRKRD",9],["IIKDKDKD",7],["DKDKIKKR",8],["IKRDKKKI",7],["IIKDDDDKK",8],["DKRKKKIII",8],["RKRKKR",6],["IKKKDDK",4],["RKKKISD",8],["RIKKDSK",8],["SKKRKRD",7],["KKDDDKSII",9],["IKSDKRK",8],["SRKRKRD",9],["IKRKKDSD",9],["RKIKIKDS",9],["RSKKIKRD",9],["KSIKDDKR",9],["RKISDKKI",9],["KSKKKRI",6],["KKRISKKD",8],["DKRSKIK",8],["RDDKIKKS",8],["IKKRSKKD",8],["ISDKKKRI",9],["RSKKRKD",7],["IKIKDKSD",8],["SIKRIKKD",9],["KSKRIIKD",9],["RSKRDKIK",9]] as const;
for(let start=0;start<88;start+=6) test("Align expanded tapes "+(start+13)+"–"+(Math.min(start+6,88)+12),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let j=start;j<Math.min(start+6,88);j++){
    const i=j+12,[route,cost]=expanded[j];
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","print-tape-"+(i+1));
    expect(await completion(page)).not.toContain(i);
    await play(page,isMobile,route);
    await done(page,i,route,cost);
  }
  expect(errors).toEqual([]);
});
test("Progress indices survive the expansion; cursor boundaries and swaps stay independent",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await play(page,isMobile,routes[11]);
  await done(page,11,routes[11],costs[11]);
  await page.reload();
  await expect.poll(()=>completion(page)).toEqual([11]);
  await openGame(page,title);
  await chooseLevel(page,12);
  await play(page,isMobile,"IKK");
  await expect(track(page,0)).toHaveAttribute("data-position","2");
  await expect(track(page,1)).toHaveAttribute("data-position","3");
  await expect(op(page,"I")).toBeDisabled();
  await expect(op(page,"D")).toBeEnabled();
  await play(page,isMobile,"DD");
  await done(page,12,"IKKDD",3);
  await expect.poll(()=>completion(page)).toEqual([11,12]);
  await chooseLevel(page,34);
  await play(page,isMobile,"KI");
  await expect(track(page,0)).toHaveAttribute("data-position","1");
  await expect(track(page,1)).toHaveAttribute("data-position","2");
  await expect(op(page,"S")).toContainText("EA → AE");
  await play(page,isMobile,"S");
  await expect(track(page,0)).toHaveAttribute("data-position","3");
  await expect(track(page,1)).toHaveAttribute("data-position","4");
  await expect(track(page,1).locator('[data-state="past"]')).toHaveCount(4);
  await play(page,isMobile,"KKK");
  await done(page,34,"KISKKK",2);
});
test("An initially cheap edit can make the finish unaffordable",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,56);
  await play(page,isMobile,"D");
  await menu(page,isMobile,"提示");
  await expect(status(page)).toContainText("余下印带至少需要 11 点。预算只剩 8 点");
  await menu(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-spent","0");
  await play(page,isMobile,"IKDDDKKKII");
  await done(page,56,"IKDDDKKKII",9);
});
test("Final four cost-nine routes and insufficient-budget guards",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  if(isMobile) for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    for(const i of [0,1]) await expect(track(page,i).locator(".pt-stamp")).toHaveCount(8);
    const sizes=await page.locator(".pt-tools button,.pt-stamp").evaluateAll(items=>items.map(x=>[x.clientWidth,x.scrollWidth,x.getBoundingClientRect().height,x.tagName] as const));
    expect(sizes.every(([a,b,h,tag])=>a>=b&&(tag!=="BUTTON"||h>=44))).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await root(page).locator(".pt-panel").screenshot({path:info.outputPath("tape100-"+width+".png"),animations:"disabled"});
  }
  await play(page,isMobile,"D");
  await expect(root(page)).toHaveAttribute("data-spent","1");
  await menu(page,isMobile,"提示");
  await expect(status(page)).toContainText("余下印带至少需要 9 点。预算只剩 8 点");
  await menu(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-route","");
  await play(page,isMobile,"RDKRDKIK");
  const positions=await Promise.all([0,1].map(i=>track(page,i).getAttribute("data-position")));
  await expect(root(page)).toHaveAttribute("data-spent","8");
  await expect(op(page,"I")).toHaveAttribute("data-affordable","false");
  await play(page,isMobile,"I");
  await expect(status(page)).toContainText("预算只剩 1 点；没有移动印带。");
  for(const i of [0,1]) await expect(track(page,i)).toHaveAttribute("data-position",positions[i]!);
  await expect(root(page)).toHaveAttribute("data-route","RDKRDKIK");
  expect(await completion(page)).not.toContain(99);
  for(const route of ["RSKRDKIK","RSKDRKIK","RSKIKRDK","RSKIKDRK"]){
    await menu(page,isMobile,"重来");
    await play(page,isMobile,"R");
    await expect(root(page)).toHaveAttribute("data-spent","2");
    await play(page,isMobile,route.slice(1));
    await done(page,99,route,9);
  }
  await page.reload();
  await expect.poll(()=>completion(page)).toContain(99);
});
