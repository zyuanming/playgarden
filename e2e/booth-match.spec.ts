import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="展台配对";
const root=(p:Page)=>p.locator(".booth-match");
const status=(p:Page)=>p.locator(".bm-status");
const conflict=(p:Page)=>p.locator(".bm-conflict");
const team=(p:Page,i:number)=>p.locator('[data-team="'+i+'"]');
const booth=(p:Page,i:number)=>p.locator('[data-booth="'+i+'"]');
const activate=(b:ReturnType<Page["locator"]>,m:boolean)=>m?b.tap():b.press("Enter");
const hit=(p:Page,m:boolean,label:string)=>activate(p.getByRole("button",{name:label,exact:true}),m);
const done=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["booth-match"]??[],STORAGE_KEY);
async function move(p:Page,m:boolean,i:number,j:number){
  if(await team(p,i).getAttribute("aria-pressed")!=="true") await activate(team(p,i),m);
  await activate(booth(p,j),m);
}
async function arrange(p:Page,m:boolean,seats:string){
  for(const [i,place] of [...seats].entries()){
    if((await root(p).getAttribute("data-seats"))?.[i]!==place) await move(p,m,i,Number(place));
  }
  await expect(root(p)).toHaveAttribute("data-seats",seats);
}
const answers=["021","210","012","2301","2301","1230","0321","20431","04213","14320","420315","023541"];
for(let start=0;start<12;start+=3) test("Complete boards "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let level=start;level<start+3;level++){
    await chooseLevel(page,level);
    await expect(root(page)).toHaveAttribute("data-board","booth-match-"+String(level+1).padStart(2,"0"));
    await arrange(page,isMobile,answers[level]);
    await expect(root(page)).toHaveAttribute("data-won","false");
    expect(await done(page)).not.toContain(level);
    await hit(page,isMobile,"提交安排");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(level);
  }
  expect(errors).toEqual([]);
});

test("Incomplete, displaced team, mutual conflict, and both stable answers",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,0);
  await hit(page,isMobile,"提交安排");
  await expect(status(page)).toContainText("还有 3 支队伍");
  await move(page,isMobile,0,0);
  await move(page,isMobile,1,0);
  await expect(root(page)).toHaveAttribute("data-seats","_0_");
  await hit(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-seats","0__");
  await arrange(page,isMobile,"012");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","2,1");
  await expect(conflict(page).locator('[data-rank-change="team"]')).toContainText("乐器（第 2）→ 木工（第 1）");
  await expect(conflict(page).locator('[data-rank-change="booth"]')).toContainText("海狸队（第 3）→ 燕子队（第 2）");
  expect(await done(page)).not.toContain(0);
  await activate(booth(page,1),isMobile);
  await expect(root(page)).toHaveAttribute("data-seats","021");
  await hit(page,isMobile,"提交安排");
  await expect.poll(()=>done(page)).toContain(0);
  await chooseLevel(page,2);
  for(const solution of ["012","210"]){
    await arrange(page,isMobile,solution);
    await hit(page,isMobile,"提交安排");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await hit(page,isMobile,"重来");
  }
});

test("One swap exposes another blocking pair; undo restores the old arrangement",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,4);
  await arrange(page,isMobile,"2013");
  await hit(page,isMobile,"提示");
  await expect(conflict(page)).toHaveAttribute("data-conflict","3,1");
  await activate(booth(page,1),isMobile);
  await expect(root(page)).toHaveAttribute("data-seats","2031");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","2,0");
  expect(await done(page)).not.toContain(4);
  await hit(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-seats","2013");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","3,1");
  await arrange(page,isMobile,"2301");
  await hit(page,isMobile,"提交安排");
  await expect.poll(()=>done(page)).toContain(4);
});

test("Finale rejects the minimum rank sum and accepts all three stable arrangements",async({page,isMobile},info)=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  await chooseLevel(page,11);
  await arrange(page,isMobile,"231540");
  await expect(page.locator("[data-rank-total]")).toHaveText("27");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","2,4");
  await expect(conflict(page).locator('[data-rank-change="team"]')).toContainText("木工（第 4）→ 种植（第 3）");
  await expect(conflict(page).locator('[data-rank-change="booth"]')).toContainText("白鹭队（第 3）→ 燕子队（第 2）");
  expect(await done(page)).not.toContain(11);
  if(isMobile) for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await page.locator(".bm-floor button,.bm-footer button").evaluateAll(controls=>controls.map(c=>[c.clientWidth,c.scrollWidth,c.getBoundingClientRect().height]));
    expect(sizes.every(([inside,scroll,h])=>inside>=scroll&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator(".bm-panel").screenshot({path:info.outputPath("booth-"+width+".png"),animations:"disabled"});
  }
  const prefs=page.locator(".bm-all summary");
  await activate(prefs,isMobile);
  await expect(page.locator(".bm-all h5")).toHaveCount(12);
  await expect(page.locator(".bm-all h5").last()).toBeVisible();
  await activate(prefs,isMobile);
  await activate(booth(page,4),isMobile);
  await expect(root(page)).toHaveAttribute("data-seats","234510");
  for(const [solution,total] of [["234510","28"],["023541","33"],["234501","31"]]){
    await arrange(page,isMobile,solution);
    await expect(page.locator("[data-rank-total]")).toHaveText(total);
    await expect(root(page)).toHaveAttribute("data-won","false");
    await hit(page,isMobile,"提交安排");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(11);
    await hit(page,isMobile,"重来");
  }
  await page.reload();
  await expect.poll(()=>done(page)).toContain(11);
  expect(errors).toEqual([]);
});

const campaign: [string,number][] = [
  ["012",9],
  ["120",9],
  ["021",8],
  ["201",9],
  ["102",11],
  ["201",8],
  ["012",9],
  ["102",11],
  ["102",10],
  ["0123",17],
  ["0132",14],
  ["3012",14],
  ["3012",12],
  ["1320",14],
  ["3210",13],
  ["0312",13],
  ["3210",14],
  ["3210",14],
  ["3021",14],
  ["1302",12],
  ["1302",15],
  ["1023",13],
  ["3210",13],
  ["0231",14],
  ["0213",13],
  ["3201",13],
  ["2301",14],
  ["2103",15],
  ["3102",14],
  ["1203",12],
  ["0321",13],
  ["32041",22],
  ["10432",19],
  ["41302",21],
  ["24301",18],
  ["34102",19],
  ["30241",20],
  ["42310",19],
  ["42031",20],
  ["02413",22],
  ["14230",19],
  ["34201",17],
  ["01342",18],
  ["31420",18],
  ["01432",23],
  ["31024",21],
  ["10342",24],
  ["24130",17],
  ["01243",27],
  ["04213",21],
  ["12034",19],
  ["32014",20],
  ["14023",23],
  ["30241",24],
  ["10423",23],
  ["31024",22],
  ["01342",21],
  ["01234",26],
  ["40312",22],
  ["23041",21],
  ["20314",21],
  ["04132",18],
  ["13024",22],
  ["01243",23],
  ["23104",20],
  ["20134",15],
  ["320145",34],
  ["103245",30],
  ["531420",28],
  ["021345",26],
  ["420315",25],
  ["250341",26],
  ["254130",25],
  ["024513",28],
  ["021354",29],
  ["342510",31],
  ["054321",33],
  ["021453",27],
  ["410352",24],
  ["203451",30],
  ["134520",26],
  ["215034",31],
  ["012534",27],
  ["012345",31],
  ["052341",32],
  ["231054",27],
  ["012354",33],
  ["423015",32],
];
for(let start=0;start<campaign.length;start+=6){
  const end=Math.min(campaign.length,start+6);
  test("Expanded matching "+(start+13)+"–"+(end+12),async({page,isMobile})=>{
    const errors=captureErrors(page);
    await openGame(page,title);
    for(let j=start;j<end;j++){
      const i=j+12;
      await chooseLevel(page,i);
      await expect(root(page)).toHaveAttribute("data-board","booth-match-"+(i+1));
      const [solution,ranks]=campaign[j];
      await arrange(page,isMobile,solution);
      await expect(page.locator("[data-rank-total]")).toHaveText(String(ranks));
      expect(await done(page)).not.toContain(i);
      await hit(page,isMobile,"提交安排");
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>done(page)).toContain(i);
    }
    expect(errors).toEqual([]);
  });
}
test("Old progress remains distinct when advancing from 12 to 13",async({page,isMobile})=>{
  await openGame(page,title);
  for(const reload of [true,false]){
    await chooseLevel(page,11);
    await arrange(page,isMobile,"234510");
    await hit(page,isMobile,"提交安排");
    await expect.poll(()=>done(page)).toEqual([11]);
    if(reload){
      await page.reload();
      await expect.poll(()=>done(page)).toEqual([11]);
      await openGame(page,title);
    }
  }
  await hit(page,isMobile,"下一关");
  await expect(root(page)).toHaveAttribute("data-board","booth-match-13");
  await arrange(page,isMobile,"102");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","0,0");
  await expect(conflict(page).locator('[data-rank-change="team"]')).toContainText("木工（第 3）→ 纸艺（第 1）");
  await expect(conflict(page).locator('[data-rank-change="booth"]')).toContainText("海狸队（第 3）→ 松鼠队（第 1）");
  expect(await done(page)).toEqual([11]);
  await activate(booth(page,0),isMobile);
  await expect(root(page)).toHaveAttribute("data-seats","012");
  await hit(page,isMobile,"提交安排");
  await expect.poll(()=>done(page)).toEqual([11,12]);
  await page.reload();
  await expect.poll(()=>done(page)).toEqual([11,12]);
});
test("A two-swap chain and undo; different stable rank sums",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,34);
  await arrange(page,isMobile,"3102");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","3,0");
  await activate(booth(page,0),isMobile);
  await expect(root(page)).toHaveAttribute("data-seats","3120");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","2,1");
  await activate(booth(page,1),isMobile);
  await expect(root(page)).toHaveAttribute("data-seats","3210");
  await hit(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-seats","3120");
  await hit(page,isMobile,"撤销");
  await expect(root(page)).toHaveAttribute("data-seats","3102");
  await arrange(page,isMobile,"3210");
  await hit(page,isMobile,"提交安排");
  await expect.poll(()=>done(page)).toContain(34);
  await chooseLevel(page,56);
  for(const [solution,total] of [["01432",23],["14320",27],["21430",23]] as const){
    await arrange(page,isMobile,solution);
    await expect(page.locator("[data-rank-total]")).toHaveText(String(total));
    await expect(root(page)).toHaveAttribute("data-won","false");
    await hit(page,isMobile,"提交安排");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await hit(page,isMobile,"重来");
  }
});
test("Level 100 rejects the best sum and accepts four separate arrangements",async({page,isMobile},info)=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  await chooseLevel(page,99);
  await arrange(page,isMobile,"534120");
  await expect(page.locator("[data-rank-total]")).toHaveText("28");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","0,4");
  await expect(conflict(page).locator('[data-rank-change="team"]')).toContainText("拼图（第 3）→ 种植（第 2）");
  await expect(conflict(page).locator('[data-rank-change="booth"]')).toContainText("燕子队（第 2）→ 松鼠队（第 1）");
  expect(await done(page)).not.toContain(99);
  if(isMobile) for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await page.locator(".bm-floor button,.bm-footer button").evaluateAll(items=>items.map(x=>[x.clientWidth,x.scrollWidth,x.getBoundingClientRect().height]));
    expect(sizes.every(([a,b,h])=>a>=b&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator(".bm-panel").screenshot({path:info.outputPath("matching-100-"+width+".png"),animations:"disabled"});
  }
  await activate(booth(page,4),isMobile);
  await expect(root(page)).toHaveAttribute("data-seats","435120");
  await hit(page,isMobile,"提交安排");
  await expect(conflict(page)).toHaveAttribute("data-conflict","5,5");
  expect(await done(page)).not.toContain(99);
  for(const [solution,total] of [["423015",32],["423150",34],["431025",31],["435021",31]] as const){
    await hit(page,isMobile,"重来");
    await arrange(page,isMobile,solution);
    await expect(page.locator("[data-rank-total]")).toHaveText(String(total));
    await expect(root(page)).toHaveAttribute("data-won","false");
    await hit(page,isMobile,"提交安排");
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>done(page)).toContain(99);
  }
  await page.reload();
  await expect.poll(()=>done(page)).toContain(99);
  expect(errors).toEqual([]);
});
