import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="配方比例";
const root=(p:Page)=>p.locator(".recipe-ratio");
const order=(p:Page,i:number)=>p.locator('[data-order="'+i+'"]');
const control=(p:Page,key:string,i:number)=>p.locator('[data-control="'+key+"-"+i+'"]');
const stock=(p:Page,i:number)=>p.locator('[data-stock="'+i+'"]');
const hit=(p:Page,touch:boolean,name:string)=>touch?p.getByRole("button",{name,exact:true}).tap():p.getByRole("button",{name,exact:true}).press("Enter");
const done=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["recipe-ratio"]??[],STORAGE_KEY);
const names=["果露","茶汤","清水"],cups=["甲杯勺数","乙杯勺数","丙杯勺数"];

async function set(p:Page,t:boolean,key:"mix"|"scoops",target:number[]){
  const labels=key==="mix"?names:cups;
  const now=await Promise.all(target.map(async(_,i)=>Number(await control(p,key,i).textContent())));
  for(let i=0;i<target.length;i++) for(;now[i]>target[i];now[i]--) await hit(p,t,"减少"+labels[i]);
  for(let i=0;i<target.length;i++) for(;now[i]<target[i];now[i]++) await hit(p,t,"增加"+labels[i]);
}
const answers=[{"mix":[1,2],"scoops":[1],"used":[1,2],"pours":[[1,2]]},{"mix":[3,1],"scoops":[2],"used":[6,2],"pours":[[6,2]]},{"mix":[1,3],"scoops":[1],"used":[1,3],"pours":[[3,3]]},{"mix":[2,4],"scoops":[1,2],"used":[6,12],"pours":[[5,4],[9,9]]},{"mix":[4,2],"scoops":[1,3],"used":[16,8],"pours":[[4,8],[14,10]]},{"mix":[3,3],"scoops":[2,2],"used":[12,12],"pours":[[6,12],[12,6]]},{"mix":[1,3],"scoops":[2,2],"used":[4,12],"pours":[[6,6],[3,9]]},{"mix":[1,2,3],"scoops":[3,1],"used":[4,8,12],"pours":[[6,6,12],[1,2,3]]},{"mix":[3,1,2],"scoops":[2,1],"used":[9,3,6],"pours":[[6,2,4],[3,5,4]]},{"mix":[2,1,3],"scoops":[1,3],"used":[8,4,12],"pours":[[7,2,3],[6,4,14]]},{"mix":[1,3,2],"scoops":[4,3,2],"used":[9,27,18],"pours":[[6,12,9],[4,10,10],[3,6,9]]},{"mix":[3,2,1],"scoops":[3,3,1],"used":[21,14,7],"pours":[[14,6,4],[14,6,4],[3,7,2]]}];
for(let start=0;start<answers.length;start+=3) test("Deliver levels "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+3;i++){
    await chooseLevel(page,i);
    await expect(root(page)).toHaveAttribute("data-board","recipe-ratio-"+String(i+1).padStart(2,"0"));
    const {mix,scoops,pours}=answers[i];
    await set(page,isMobile,"mix",mix);
    await set(page,isMobile,"scoops",scoops);
    await expect(root(page)).toHaveAttribute("data-won","false");
    expect(await done(page)).not.toContain(i);
    for(const [j,v] of pours.entries()){
      await expect(order(page,j)).toHaveAttribute("data-actual",v.join(","));
      await expect(order(page,j)).toHaveAttribute("data-ratio","true");
      await expect(order(page,j)).toHaveAttribute("data-volume","true");
    }
    await hit(page,isMobile,"交付");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});
test("Ratio preserved at double volume and two orders share the recipe",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,1);
  await set(page,isMobile,"mix",[3,1]);
  await expect(order(page,0)).toHaveAttribute("data-ratio","true");
  await expect(order(page,0)).toHaveAttribute("data-volume","false");
  await hit(page,isMobile,"交付");
  await expect(page.locator(".rr-status")).toContainText("容量");
  await set(page,isMobile,"scoops",[2]);
  await expect(order(page,0)).toHaveAttribute("data-actual","6,2");
  await expect(order(page,0)).toHaveAttribute("data-ratio","true");
  await expect(order(page,0)).toHaveAttribute("data-volume","true");
  await hit(page,isMobile,"交付");
  await expect.poll(()=>done(page)).toContain(1);
  await chooseLevel(page,3);
  await set(page,isMobile,"mix",[3,3]);
  await set(page,isMobile,"scoops",[4,1]);
  await expect(order(page,0)).toHaveAttribute("data-ratio","true");
  await expect(order(page,0)).toHaveAttribute("data-volume","true");
  await expect(order(page,1)).toHaveAttribute("data-ratio","false");
  await hit(page,isMobile,"交付");
  await expect(root(page)).toHaveAttribute("data-won","false");
  await set(page,isMobile,"mix",[2,4]);
  await set(page,isMobile,"scoops",[1,2]);
  await hit(page,isMobile,"交付");
  await expect.poll(()=>done(page)).toContain(3);
});
test("Finale rejects one missing tea mark, undo restores stock, completion survives reload",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await set(page,isMobile,"mix",[2,3,1]);
  await set(page,isMobile,"scoops",[1,1,3]);
  await expect(page.locator('[data-order][data-ratio="true"][data-volume="true"]')).toHaveCount(3);
  for(const [i,n] of [11,-1,3].entries()) await expect(stock(page,i)).toHaveAttribute("data-remaining",String(n));
  await hit(page,isMobile,"交付");
  await expect(page.locator(".rr-status")).toHaveText("共享库存：茶汤还差 1 格。");
  await expect(root(page)).toHaveAttribute("data-won","false");
  expect(await done(page)).not.toContain(11);
  await hit(page,isMobile,"减少丙杯勺数");
  await expect(stock(page,1)).toHaveAttribute("data-remaining","2");
  await hit(page,isMobile,"撤销");
  await expect(stock(page,1)).toHaveAttribute("data-remaining","-1");
  await set(page,isMobile,"mix",[3,2,1]);
  await set(page,isMobile,"scoops",[3,3,1]);
  for(const [i,n] of [0,0,1].entries()) await expect(stock(page,i)).toHaveAttribute("data-remaining",String(n));
  await hit(page,isMobile,"交付");
  await expect.poll(()=>done(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>done(page)).toContain(11);
});

const campaign=[
  {"mix":[1,5],"scoops":[4],"pours":[[5,25]]},
  {"mix":[3,2],"scoops":[4],"pours":[[14,12]]},
  {"mix":[2,1],"scoops":[3],"pours":[[8,4]]},
  {"mix":[1,3],"scoops":[1],"pours":[[5,4]]},
  {"mix":[4,1],"scoops":[4],"pours":[[20,5]]},
  {"mix":[2,3],"scoops":[2],"pours":[[6,6]]},
  {"mix":[3,3],"scoops":[2],"pours":[[7,7]]},
  {"mix":[4,2],"scoops":[1],"pours":[[4,10]]},
  {"mix":[2,2],"scoops":[1],"pours":[[4,4]]},
  {"mix":[4,2],"scoops":[1],"pours":[[6,7]]},
  {"mix":[1,2],"scoops":[2],"pours":[[3,6]]},
  {"mix":[1,2],"scoops":[4],"pours":[[8,8]]},
  {"mix":[2,2],"scoops":[2],"pours":[[8,8]]},
  {"mix":[3,2],"scoops":[2],"pours":[[8,7]]},
  {"mix":[3,3],"scoops":[3],"pours":[[10,10]]},
  {"mix":[3,2],"scoops":[2],"pours":[[6,10]]},
  {"mix":[1,4],"scoops":[4],"pours":[[5,20]]},
  {"mix":[1,4],"scoops":[3],"pours":[[8,12]]},
  {"mix":[4,2],"scoops":[3],"pours":[[16,8]]},
  {"mix":[1,2],"scoops":[2],"pours":[[2,10]]},
  {"mix":[2,2],"scoops":[3],"pours":[[8,8]]},
  {"mix":[1,5],"scoops":[1],"pours":[[8,5]]},
  {"mix":[3,3],"scoops":[3,2],"pours":[[14,10],[6,12]]},
  {"mix":[1,4],"scoops":[1,2],"pours":[[6,4],[6,9]]},
  {"mix":[1,1,2],"scoops":[4,4],"pours":[[6,4,14],[8,6,10]]},
  {"mix":[1,4],"scoops":[1,2],"pours":[[6,4],[6,9]]},
  {"mix":[2,2],"scoops":[2,3],"pours":[[12,4],[6,10]]},
  {"mix":[2,3,1],"scoops":[4,3],"pours":[[9,12,6],[10,10,4]]},
  {"mix":[3,2],"scoops":[1,3],"pours":[[3,6],[11,11]]},
  {"mix":[2,3],"scoops":[3,1],"pours":[[11,11],[7,3]]},
  {"mix":[1,1,4],"scoops":[3,3],"pours":[[6,4,14],[6,6,12]]},
  {"mix":[1,4],"scoops":[3,1],"pours":[[6,14],[6,6]]},
  {"mix":[4,2],"scoops":[3,4],"pours":[[18,6],[16,16]]},
  {"mix":[2,2,1],"scoops":[3,3],"pours":[[6,10,4],[8,6,6]]},
  {"mix":[1,3],"scoops":[1,4],"pours":[[7,5],[7,14]]},
  {"mix":[3,2],"scoops":[3,3],"pours":[[9,9],[14,6]]},
  {"mix":[1,1,4],"scoops":[1,3],"pours":[[2,6,4],[4,6,14]]},
  {"mix":[3,2],"scoops":[3,3],"pours":[[10,10],[14,6]]},
  {"mix":[3,3],"scoops":[4,3],"pours":[[12,15],[14,10]]},
  {"mix":[1,1,4],"scoops":[3,1],"pours":[[6,6,12],[6,2,4]]},
  {"mix":[2,2],"scoops":[2,4],"pours":[[4,12],[16,8]]},
  {"mix":[3,3],"scoops":[4,4],"pours":[[15,12],[12,15]]},
  {"mix":[2,1,1],"scoops":[4,4],"pours":[[12,8,4],[14,4,6]]},
  {"mix":[2,4],"scoops":[4,1],"pours":[[16,16],[8,4]]},
  {"mix":[4,2],"scoops":[3,1],"pours":[[18,6],[6,3]]},
  {"mix":[5,1],"scoops":[3,1],"pours":[[20,4],[6,6]]},
  {"mix":[3,3],"scoops":[4,1],"pours":[[15,12],[7,7]]},
  {"mix":[3,2],"scoops":[4,1],"pours":[[18,9],[3,2]]},
  {"mix":[2,4],"scoops":[3,3],"pours":[[8,16],[6,18]]},
  {"mix":[1,3,2],"scoops":[1,3],"pours":[[2,6,4],[6,10,8]]},
  {"mix":[1,1,2],"scoops":[1,4],"pours":[[2,2,4],[8,8,8]]},
  {"mix":[1,1,4],"scoops":[1,2],"pours":[[2,2,8],[6,3,9]]},
  {"mix":[2,2,1],"scoops":[1,3],"pours":[[4,4,2],[10,6,4]]},
  {"mix":[2,3,1],"scoops":[3,3],"pours":[[6,9,3],[6,14,4]]},
  {"mix":[2,3,1],"scoops":[2,1],"pours":[[9,6,3],[4,6,2]]},
  {"mix":[2,2,1],"scoops":[3,3],"pours":[[8,8,4],[6,10,4]]},
  {"mix":[1,3,1],"scoops":[3,1],"pours":[[4,10,6],[1,3,1]]},
  {"mix":[2,3,1],"scoops":[1,4],"pours":[[2,3,1],[9,12,6]]},
  {"mix":[2,1,3],"scoops":[3,2],"pours":[[10,4,10],[4,2,6]]},
  {"mix":[1,1,2],"scoops":[4,3],"pours":[[4,8,12],[3,3,6]]},
  {"mix":[1,1,4],"scoops":[1,2],"pours":[[2,2,8],[6,3,9]]},
  {"mix":[2,2,2],"scoops":[1,3],"pours":[[2,2,2],[6,6,12]]},
  {"mix":[2,1,3],"scoops":[2,1],"pours":[[6,6,6],[2,1,3]]},
  {"mix":[1,2,1],"scoops":[2,2],"pours":[[3,6,3],[8,4,4]]},
  {"mix":[1,1,4],"scoops":[2,1],"pours":[[6,3,9],[1,1,4]]},
  {"mix":[1,2,2],"scoops":[3,1],"pours":[[6,8,6],[2,4,4]]},
  {"mix":[2,1,1],"scoops":[1,4,4],"pours":[[2,7,3],[14,4,6],[14,6,4]]},
  {"mix":[1,1,2],"scoops":[3,1,1],"pours":[[5,5,10],[7,3,2],[3,3,6]]},
  {"mix":[1,1,4],"scoops":[3,2,1],"pours":[[4,6,14],[3,6,9],[5,2,5]]},
  {"mix":[3,1,1],"scoops":[1,2,2],"pours":[[3,5,2],[9,3,3],[6,6,3]]},
  {"mix":[1,1,2],"scoops":[4,2,4],"pours":[[8,6,10],[8,4,4],[6,4,14]]},
  {"mix":[1,1,2],"scoops":[1,2,1],"pours":[[2,2,4],[2,2,4],[3,3,6]]},
  {"mix":[2,3,1],"scoops":[4,3,3],"pours":[[9,12,6],[8,10,6],[6,14,4]]},
  {"mix":[1,4,1],"scoops":[2,1,2],"pours":[[6,9,3],[1,4,1],[2,8,2]]},
  {"mix":[1,2,1],"scoops":[2,4,1],"pours":[[4,4,8],[6,10,8],[7,2,3]]},
  {"mix":[1,1,4],"scoops":[1,1,2],"pours":[[2,6,4],[2,5,5],[2,2,8]]},
  {"mix":[2,1,3],"scoops":[2,3,3],"pours":[[6,6,6],[8,6,10],[6,6,12]]},
  {"mix":[2,1,2],"scoops":[3,1,2],"pours":[[6,6,8],[4,2,4],[6,3,6]]},
  {"mix":[2,1,1],"scoops":[1,4,4],"pours":[[2,7,3],[14,4,6],[12,4,8]]},
  {"mix":[2,1,3],"scoops":[3,3,1],"pours":[[6,3,9],[8,6,10],[2,1,3]]},
  {"mix":[1,2,1],"scoops":[3,4,4],"pours":[[4,6,6],[6,10,8],[4,16,4]]},
  {"mix":[4,1,1],"scoops":[1,3,1],"pours":[[8,2,2],[14,4,6],[8,2,2]]},
  {"mix":[1,3,2],"scoops":[1,3,3],"pours":[[2,3,7],[4,14,6],[6,10,8]]},
  {"mix":[1,3,1],"scoops":[1,1,3],"pours":[[1,3,1],[2,6,2],[6,10,4]]},
  {"mix":[1,1,3],"scoops":[2,3,3],"pours":[[3,6,6],[4,6,10],[6,4,10]]},
  {"mix":[2,1,3],"scoops":[3,2,4],"pours":[[8,6,10],[4,2,6],[9,6,12]]},
  {"mix":[1,2,1],"scoops":[2,4,4],"pours":[[4,4,8],[6,10,8],[8,10,6]]},
  {"mix":[2,1,3],"scoops":[2,1,3],"pours":[[4,4,16],[7,2,3],[6,4,14]]},
];
for(let start=0;start<campaign.length;start+=6){
  const end=Math.min(campaign.length,start+6);
  test("Expanded recipes "+(start+13)+"–"+(end+12),async({page,isMobile})=>{
    const errors=captureErrors(page);
    await openGame(page,title);
    for(let j=start;j<end;j++){
      const i=j+12;
      await chooseLevel(page,i);
      await expect(root(page)).toHaveAttribute("data-board","recipe-ratio-"+(i+1));
      const {mix,scoops,pours}=campaign[j];
      await set(page,isMobile,"mix",mix);
      await set(page,isMobile,"scoops",scoops);
      for(const [k,pour] of pours.entries()){
        await expect(order(page,k)).toHaveAttribute("data-actual",pour.join(","));
        await expect(order(page,k)).toHaveAttribute("data-ratio","true");
        await expect(order(page,k)).toHaveAttribute("data-volume","true");
      }
      expect(await done(page)).not.toContain(i);
      await hit(page,isMobile,"交付");
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>done(page)).toContain(i);
    }
    expect(errors).toEqual([]);
  });
}
test("Old level 12 survives reload; level 13 records separately",async({page,isMobile})=>{
  await openGame(page,title);
  for(const reload of [true,false]){
    await chooseLevel(page,11);
    await set(page,isMobile,"mix",[3,2,1]);
    await set(page,isMobile,"scoops",[3,3,1]);
    await hit(page,isMobile,"交付");
    await expect.poll(()=>done(page)).toEqual([11]);
    if(reload){
      await page.reload();
      await expect.poll(()=>done(page)).toEqual([11]);
      await openGame(page,title);
    }
  }
  await hit(page,isMobile,"下一关");
  await expect(root(page)).toHaveAttribute("data-board","recipe-ratio-13");
  await set(page,isMobile,"mix",[1,5]);
  await expect(order(page,0)).toHaveAttribute("data-actual","2,10");
  await expect(order(page,0)).toHaveAttribute("data-ratio","true");
  await expect(order(page,0)).toHaveAttribute("data-volume","false");
  await set(page,isMobile,"scoops",[4]);
  await expect(order(page,0)).toHaveAttribute("data-actual","5,25");
  await expect(order(page,0)).toHaveAttribute("data-ratio","true");
  await expect(order(page,0)).toHaveAttribute("data-volume","true");
  expect(await done(page)).toEqual([11]);
  await hit(page,isMobile,"交付");
  await expect.poll(()=>done(page)).toEqual([11,12]);
  await page.reload();
  await expect.poll(()=>done(page)).toEqual([11,12]);
});

test("Shared stock and the third order each matter independently",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,56);
  await set(page,isMobile,"mix",[4,2]);
  await set(page,isMobile,"scoops",[3,3]);
  await expect(page.locator('[data-order][data-ratio="true"][data-volume="true"]')).toHaveCount(2);
  await expect(stock(page,0)).toHaveAttribute("data-remaining","-7");
  await expect(stock(page,1)).toHaveAttribute("data-remaining","-3");
  await hit(page,isMobile,"交付");
  expect(await done(page)).not.toContain(56);
  await set(page,isMobile,"scoops",[3,1]);
  await hit(page,isMobile,"交付");
  await expect.poll(()=>done(page)).toContain(56);
  await chooseLevel(page,78);
  await set(page,isMobile,"mix",[1,2,1]);
  await set(page,isMobile,"scoops",[4,1,1]);
  await expect(page.locator('[data-order][data-ratio="true"][data-volume="true"]')).toHaveCount(2);
  for(const n of [1,2,3,4]){
    await set(page,isMobile,"scoops",[4,1,n]);
    await expect(order(page,2)).toHaveAttribute("data-ratio","false");
  }
  await hit(page,isMobile,"交付");
  expect(await done(page)).not.toContain(78);
  await set(page,isMobile,"mix",[2,1,1]);
  await set(page,isMobile,"scoops",[1,4,4]);
  await hit(page,isMobile,"交付");
  await expect.poll(()=>done(page)).toContain(78);
});

test("Level 100: six scoops can use less fruit than five",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  await set(page,isMobile,"mix",[3,1,2]);
  await set(page,isMobile,"scoops",[1,3,1]);
  await expect(page.locator('[data-order][data-ratio="true"][data-volume="true"]')).toHaveCount(3);
  for(const [i,n] of [-1,3,10].entries()) await expect(stock(page,i)).toHaveAttribute("data-remaining",String(n));
  await hit(page,isMobile,"交付");
  await expect(page.locator(".rr-status")).toHaveText("共享库存：果露还差 1 格。");
  expect(await done(page)).not.toContain(99);
  await hit(page,isMobile,"减少乙杯勺数");
  await expect(stock(page,0)).toHaveAttribute("data-remaining","2");
  await hit(page,isMobile,"撤销");
  await expect(stock(page,0)).toHaveAttribute("data-remaining","-1");
  if(isMobile){
    await set(page,isMobile,"scoops",[4,3,1]);
    await expect(order(page,0).locator("h5")).toContainText("36 格");
    for(const width of [360,390]){
      await page.setViewportSize({width,height:844});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const sizes=await page.locator(".rr-order,.rr-stock,.rr-mix").evaluateAll(items=>items.map(el=>[el.clientWidth,el.scrollWidth]));
      expect(sizes.every(([inside,scroll])=>inside>=scroll)).toBe(true);
      const buttons=await page.locator(".rr-panel button").evaluateAll(items=>items.map(el=>el.getBoundingClientRect()));
      expect(buttons.every(({width,height})=>width>=44&&height>=44)).toBe(true);
      await page.locator(".rr-panel").screenshot({path:info.outputPath("recipe-100-"+width+".png"),animations:"disabled"});
    }
  }
  await set(page,isMobile,"mix",[2,1,3]);
  await set(page,isMobile,"scoops",[2,1,3]);
  for(const [i,n] of [2,2,2].entries()) await expect(stock(page,i)).toHaveAttribute("data-remaining",String(n));
  await expect(page.locator('[data-order][data-ratio="true"][data-volume="true"]')).toHaveCount(3);
  expect(await done(page)).not.toContain(99);
  await hit(page,isMobile,"交付");
  await expect.poll(()=>done(page)).toContain(99);
});
