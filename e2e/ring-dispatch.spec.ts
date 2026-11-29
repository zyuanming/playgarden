import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="环形分单", root=(p:Page)=>p.locator(".ring-dispatch");
const choice=(p:Page,i:number)=>root(p).locator(".rd-choices button").nth(i);
const submit=(p:Page)=>root(p).getByRole("button",{name:"提交分单",exact:true});
const parcel=(p:Page,key:number)=>root(p).getByRole("button",{name:new RegExp("^"+key+" 号包裹")});
const hit=(m:boolean,b:ReturnType<Page["locator"]>)=>m?b.tap():b.press("Enter");
const menu=(p:Page,label:string)=>p.getByRole("button",{name:label,exact:true});
const completed=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["ring-dispatch"]??[],STORAGE_KEY);
const goal=(p:Page,id:string)=>root(p).locator('[data-goal="'+id+'"]');
const load=(p:Page,station:string)=>root(p).locator('.rd-loads [data-owner="'+station+'"]');
const accepted=[[{"i":1,"m":[50],"l":{"A":2,"B":2,"D":1,"C":1},"r":["5:A>A@10","20:B>B@40","38:B>B@40","50:C>D@60","70:C>C@80","90:A>A@10"],"g":[true,true,true]}],[{"i":0,"m":[0,83,93,99],"l":{"D":4,"A":1,"B":1,"C":1},"r":["0:A>D@0","10:A>A@12","41:B>B@42","76:C>C@76","83:A>D@0","93:A>D@0","99:A>D@0"],"g":[true,true,true]}],[{"i":0,"m":[0],"l":{"D":1,"C":3,"A":2,"B":1},"r":["0:C>D@0","2:C>C@24","3:C>C@24","12:C>C@24","36:A>A@48","46:A>A@48","49:B>B@60"],"g":[true,true,true]}],[{"i":1,"m":[70,71],"l":{"C":2,"A":2,"D":2,"B":1},"r":["6:C>C@6","16:A>A@36","17:A>A@36","70:B>D@72","71:B>D@72","73:B>B@84","88:C>C@6"],"g":[true,true,true]}],[{"i":0,"m":[13],"l":{"D":1,"B":4,"A":2},"r":["13:B>D@24","26:B>B@72","34:B>B@72","46:B>B@72","52:B>B@72","85:A>A@6","98:A>A@6"],"g":[true,true,true]}],[{"i":0,"m":[50,65],"l":{"A":2,"C":1,"B":2,"D":2},"r":["3:A>A@30","35:C>C@36","43:B>B@48","45:B>B@48","50:A>D@72","65:A>D@72","91:A>A@30"],"g":[true,true,true]},{"i":1,"m":[50,65],"l":{"A":2,"C":1,"B":2,"D":2},"r":["3:A>A@30","35:C>C@36","43:B>B@48","45:B>B@48","50:A>D@66","65:A>D@66","91:A>A@30"],"g":[true,true,true]}],[{"i":1,"m":[39,42],"l":{"C":5,"B":2},"r":["6:C>C@24","18:C>C@24","39:A>B@78","42:A>B@78","81:C>C@24","91:C>C@24","92:C>C@24"],"g":[true,true,true]}],[{"i":2,"m":[3,8,12,47,96],"l":{"B":5,"A":2},"r":["3:C>B@30","8:C>B@30","12:C>B@30","47:C>A@66","56:A>A@66","73:B>B@84","96:C>B@30"],"g":[true,true,true]}],[{"i":0,"m":[15,19],"l":{"B":3,"D":2,"C":4},"r":["12:B>B@12","15:A>D@18","19:A>D@24","35:C>C@42","38:C>C@42","61:B>B@66","87:C>C@90","89:C>C@90","96:B>B@12"],"g":[true,true,true]}],[{"i":0,"m":[7,79,80,82,93],"l":{"D":5,"B":2,"A":2},"r":["7:C>D@12","27:B>B@30","30:B>B@30","60:A>A@72","68:A>A@72","79:C>D@6","80:C>D@6","82:C>D@6","93:C>D@6"],"g":[true,true,true]},{"i":3,"m":[60,79,80,82,93],"l":{"C":1,"B":2,"D":5,"A":1},"r":["7:C>C@18","27:B>B@30","30:B>B@30","60:A>D@60","68:A>A@72","79:C>D@6","80:C>D@6","82:C>D@6","93:C>D@6"],"g":[true,true,true]}],[{"i":1,"m":[7,9,87],"l":{"A":4,"D":3,"C":2},"r":["5:A>A@6","7:A>D@12","9:A>D@12","17:A>A@30","41:C>C@54","73:C>C@78","87:A>D@90","92:A>A@6","99:A>A@6"],"g":[true,true,true]}],[{"i":3,"m":[6,27],"l":{"D":2,"C":3,"B":3,"A":1},"r":["6:A>D@6","18:C>C@24","20:C>C@24","27:B>D@30","32:B>B@48","65:B>B@72","70:B>B@72","78:A>A@78","98:C>C@0"],"g":[true,true,true]}]] as const;
for(let start=0;start<12;start+=3)test("Dispatch accepted route plans "+(start+1)+"–"+(start+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let i=start;i<start+3;i++)for(const [j,option] of accepted[i].entries()){
    await chooseLevel(page,i);
    if(j)await hit(isMobile,menu(page,"重来"));
    await expect(root(page)).toHaveAttribute("data-board","ring-dispatch-"+String(i+1).padStart(2,"0"));
    await expect(submit(page)).toBeDisabled();
    await hit(isMobile,choice(page,option.i));
    expect(await root(page).locator(".rd-parcels button").evaluateAll(nodes=>nodes.map(x=>x.getAttribute("data-row")))).toEqual(option.r);
    const moved=root(page).locator('.rd-parcels [data-moved="true"]');
    expect(await moved.evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute("data-row")!.split(":")[0])))).toEqual(option.m);
    for(const [station,count] of Object.entries(option.l))await expect(load(page,station)).toHaveAttribute("data-count",String(count));
    await expect(root(page).locator('.rd-loads>div:not([data-count="0"])')).toHaveCount(Object.keys(option.l).length);
    if(!j)expect(await completed(page)).not.toContain(i);
    await hit(isMobile,submit(page));
    await expect(root(page)).toHaveAttribute("data-won","true");
    await expect.poll(()=>completed(page)).toContain(i);
  }
  expect(errors).toEqual([]);
});

test("Trace clockwise across zero and remove both markers for a station",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,1);
  if(!isMobile){
    await choice(page,0).focus();
    await page.keyboard.press("Tab");
    await expect(choice(page,1)).toBeFocused();
  }
  await hit(isMobile,choice(page,0));
  await hit(isMobile,parcel(page,99));
  await expect(root(page).locator(".rd-route")).toHaveAttribute("data-wrap","true");
  await expect(root(page).locator(".rd-address")).toContainText("找到标记 0，交给 D");
  await hit(isMobile,parcel(page,76));
  await expect(root(page).locator(".rd-address")).toHaveAttribute("data-equal","true");
  await expect(root(page).locator(".rd-address")).toContainText("标记 76，交给 C");
  await expect(root(page).locator(".rd-route")).toHaveCount(0);
  await chooseLevel(page,7);
  await expect(root(page).locator('.rd-station[data-owner="C"]')).toHaveCount(2);
  await hit(isMobile,choice(page,0));await hit(isMobile,submit(page));
  await expect(root(page)).toHaveAttribute("data-won","false");
  await hit(isMobile,choice(page,2));
  await expect(root(page).locator('.rd-station[data-owner="C"]')).toHaveCount(0);
  await hit(isMobile,hitUndo(page));
  await expect(root(page).locator('.rd-station[data-owner="C"]')).toHaveCount(2);
  await expect(choice(page,0)).toHaveAttribute("aria-pressed","true");
  await hit(isMobile,choice(page,2));await hit(isMobile,submit(page));
  await expect(root(page)).toHaveAttribute("data-won","true");
});
const hitUndo=(p:Page)=>menu(p,"撤销");

test("Finale rejects each near miss and counts multiple markers as one station",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  for(const [i,flags] of [[0,[true,false,true]],[1,[false,true,true]],[2,[true,true,false]]] as const){
    await hit(isMobile,choice(page,i));
    await hit(isMobile,submit(page));
    for(const [j,id] of ["moves","witness","load"].entries())await expect(goal(page,id)).toHaveAttribute("data-match",String(flags[j]));
    expect(await completed(page)).not.toContain(11);
  }
  await expect(load(page,"B")).toHaveAttribute("data-count","4");
  await expect(load(page,"B")).toHaveAttribute("data-over","true");
  await expect(load(page,"B").locator("small")).toHaveText("48：2 · 72：2");
  await hit(isMobile,choice(page,3));
  await hit(isMobile,parcel(page,27));
  await expect(root(page).locator(".rd-address")).toContainText("27 号 顺时针找到标记 30，交给 D");
  await expect(load(page,"B")).toHaveAttribute("data-count","3");
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await root(page).locator(".rd-panel").screenshot({path:info.outputPath("ring-"+width+".png"),animations:"disabled"});
  }
  expect(await completed(page)).not.toContain(11);
  await hit(isMobile,submit(page));
  await expect.poll(()=>completed(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>completed(page)).toContain(11);
});
