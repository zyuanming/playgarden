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

const expanded=[[{"flags":"111","moved":[5,8,97,98],"load":{"D":4,"C":0,"A":3,"B":0},"witness":"D","i":2}],[{"flags":"111","moved":[23],"load":{"A":6,"C":1,"D":1,"B":0},"witness":"D","i":0}],[{"flags":"111","moved":[57],"load":{"C":4,"B":1,"D":1,"A":1},"witness":"B","i":2}],[{"flags":"111","moved":[89,93],"load":{"A":8,"C":0},"witness":"A","i":2}],[{"flags":"111","moved":[35,39,46,69],"load":{"C":6,"A":1},"witness":"C","i":2}],[{"flags":"111","moved":[24,30,42,52,53,58],"load":{"C":1,"B":1,"D":6,"A":0},"witness":"D","i":0}],[{"flags":"111","moved":[7,8,71],"load":{"C":7,"B":0},"witness":"C","i":1}],[{"flags":"111","moved":[34,49],"load":{"B":5,"C":3},"witness":"B","i":0}],[{"flags":"111","moved":[11,22,26,28,74,87],"load":{"D":6,"A":0,"C":1,"B":0},"witness":"D","i":1}],[{"flags":"111","moved":[92],"load":{"A":4,"B":3,"C":0,"D":1},"witness":"B","i":0}],[{"flags":"111","moved":[80],"load":{"B":6,"D":1,"A":0,"C":0},"witness":"D","i":1}],[{"flags":"111","moved":[95],"load":{"C":6,"B":2},"witness":"C","i":1}],[{"flags":"111","moved":[65,72,83,99],"load":{"C":0,"A":1,"B":2,"D":4},"witness":"D","i":0}],[{"flags":"111","moved":[14,17],"load":{"C":3,"D":2,"B":3,"A":0},"witness":"D","i":0}],[{"flags":"111","moved":[20,25],"load":{"A":2,"C":5},"witness":"C","i":1}],[{"flags":"111","moved":[60,65,67],"load":{"B":7,"A":1},"witness":"B","i":0}],[{"flags":"111","moved":[20],"load":{"D":1,"B":0,"C":2,"A":4},"witness":"C","i":1}],[{"flags":"111","moved":[0,16,81],"load":{"B":3,"C":5},"witness":"C","i":1}],[{"flags":"111","moved":[7,24,28],"load":{"A":3,"C":5},"witness":"C","i":1}],[{"flags":"111","moved":[2,68,86,97],"load":{"A":7,"B":2},"witness":"A","i":1}],[{"flags":"111","moved":[5,33],"load":{"C":5,"B":3},"witness":"B","i":1}],[{"flags":"111","moved":[49,57,98],"load":{"C":6,"A":3},"witness":"C","i":1}],[{"flags":"111","moved":[0,73,82],"load":{"C":5,"B":3},"witness":"B","i":2}],[{"flags":"111","moved":[19,70],"load":{"C":6,"B":3},"witness":"B","i":1}],[{"flags":"111","moved":[6,60,98],"load":{"C":6,"B":2},"witness":"C","i":0}],[{"flags":"111","moved":[26,70],"load":{"C":3,"A":6},"witness":"C","i":2}],[{"flags":"111","moved":[17,21,87],"load":{"A":3,"C":5},"witness":"C","i":1}],[{"flags":"111","moved":[31,35],"load":{"B":5,"A":4},"witness":"A","i":2}],[{"flags":"111","moved":[76,90],"load":{"C":6,"A":2},"witness":"A","i":1}],[{"flags":"111","moved":[69,72,76],"load":{"A":3,"B":6},"witness":"B","i":2}],[{"flags":"111","moved":[21],"load":{"C":1,"A":7},"witness":"A","i":1}],[{"flags":"111","moved":[55,86],"load":{"C":6,"A":3},"witness":"A","i":2}],[{"flags":"111","moved":[12,30],"load":{"B":2,"C":6},"witness":"B","i":2}],[{"flags":"111","moved":[22,58,63],"load":{"A":4,"B":5},"witness":"A","i":2}],[{"flags":"111","moved":[65,66,75],"load":{"B":6,"C":2},"witness":"B","i":1}],[{"flags":"111","moved":[32,51],"load":{"B":2,"A":7},"witness":"A","i":2}],[{"flags":"111","moved":[61,96,98],"load":{"B":2,"A":3,"C":1,"D":3},"witness":"B","i":1}],[{"flags":"111","moved":[55,56],"load":{"C":3,"B":4,"A":0,"D":2},"witness":"B","i":1}],[{"flags":"111","moved":[87,90,96],"load":{"D":3,"B":3,"C":1,"A":2},"witness":"A","i":0}],[{"flags":"111","moved":[35],"load":{"A":4,"C":4,"D":1,"B":0},"witness":"A","i":1}],[{"flags":"111","moved":[75],"load":{"C":3,"B":1,"A":4,"D":1},"witness":"A","i":3}],[{"flags":"111","moved":[64,65],"load":{"A":3,"B":2,"C":2,"D":2},"witness":"C","i":0}],[{"flags":"111","moved":[77,92],"load":{"D":2,"B":0,"C":4,"A":3},"witness":"D","i":0}],[{"flags":"111","moved":[26],"load":{"B":2,"A":6,"D":1,"C":0},"witness":"A","i":2}],[{"flags":"111","moved":[43,46,48],"load":{"C":3,"A":0,"D":3,"B":3},"witness":"C","i":2}],[{"flags":"111","moved":[22,28,62],"load":{"A":1,"B":3,"D":3,"C":2},"witness":"C","i":3}],[{"flags":"111","moved":[5,94],"load":{"D":2,"B":2,"A":2,"C":3},"witness":"B","i":3}],[{"flags":"111","moved":[9,48],"load":{"C":3,"D":2,"B":2,"A":2},"witness":"C","i":3}],[{"flags":"111","moved":[78,94],"load":{"C":2,"B":2,"A":3,"D":2},"witness":"B","i":2}],[{"flags":"111","moved":[21,27],"load":{"B":1,"D":2,"C":3,"A":3},"witness":"B","i":3}],[{"flags":"111","moved":[36,76],"load":{"C":4,"A":1,"D":2,"B":2},"witness":"B","i":1}],[{"flags":"111","moved":[71,78,85],"load":{"A":3,"C":2,"D":3,"B":1},"witness":"A","i":0}],[{"flags":"111","moved":[79],"load":{"A":2,"B":2,"D":1,"C":4},"witness":"C","i":3}],[{"flags":"111","moved":[27,45],"load":{"C":1,"D":2,"B":3,"A":3},"witness":"A","i":1}],[{"flags":"111","moved":[13],"load":{"C":1,"D":1,"B":6,"A":1},"witness":"C","i":1},{"flags":"111","moved":[65],"load":{"C":1,"B":8},"witness":"C","i":3}],[{"flags":"111","moved":[6,13,20,53,59],"load":{"A":5,"C":4},"witness":"C","i":0},{"flags":"111","moved":[6,13,76,79,97],"load":{"A":0,"D":5,"B":3,"C":1},"witness":"C","i":3}],[{"flags":"111","moved":[4,5,47],"load":{"C":3,"D":3,"A":1,"B":2},"witness":"C","i":0},{"flags":"111","moved":[32,47,61],"load":{"C":6,"A":3},"witness":"C","i":1}],[{"flags":"111","moved":[0],"load":{"D":1,"A":2,"C":5,"B":1},"witness":"C","i":0},{"flags":"111","moved":[81],"load":{"A":4,"C":5},"witness":"C","i":1}],[{"flags":"111","moved":[31,36],"load":{"C":3,"B":6},"witness":"C","i":0},{"flags":"111","moved":[40,43],"load":{"C":3,"B":2,"A":2,"D":2},"witness":"C","i":3}],[{"flags":"111","moved":[36,43,52,89,94],"load":{"B":4,"C":5},"witness":"B","i":0},{"flags":"111","moved":[18,20,36,43,52],"load":{"B":2,"D":5,"C":0,"A":2},"witness":"B","i":2}],[{"flags":"111","moved":[93],"load":{"D":1,"A":4,"C":1,"B":3},"witness":"A","i":0},{"flags":"111","moved":[14],"load":{"A":5,"B":4},"witness":"A","i":2}],[{"flags":"111","moved":[39],"load":{"A":5,"D":1,"B":1,"C":2},"witness":"C","i":0},{"flags":"111","moved":[25],"load":{"A":5,"C":4},"witness":"C","i":1}],[{"flags":"111","moved":[33,37,53],"load":{"B":2,"A":2,"D":3,"C":2},"witness":"A","i":2},{"flags":"111","moved":[53,62,65],"load":{"A":4,"C":5},"witness":"A","i":3}],[{"flags":"111","moved":[60],"load":{"A":7,"B":2},"witness":"A","i":0},{"flags":"111","moved":[71],"load":{"A":7,"C":1,"D":1,"B":0},"witness":"A","i":3}],[{"flags":"111","moved":[84,85,97],"load":{"B":5,"C":4},"witness":"B","i":0},{"flags":"111","moved":[1,84,85],"load":{"D":3,"B":1,"C":4,"A":1},"witness":"B","i":2}],[{"flags":"111","moved":[12,17,21,87,91],"load":{"A":2,"D":5,"C":2,"B":0},"witness":"A","i":1},{"flags":"111","moved":[12,17,21,24,27],"load":{"A":4,"B":5},"witness":"A","i":2}],[{"flags":"111","moved":[23,67],"load":{"A":5,"C":4},"witness":"C","i":1},{"flags":"111","moved":[33,67],"load":{"A":3,"C":3,"B":1,"D":2},"witness":"C","i":3}],[{"flags":"111","moved":[1,3],"load":{"C":4,"A":5},"witness":"A","i":0},{"flags":"111","moved":[10,13],"load":{"B":2,"D":2,"C":0,"A":5},"witness":"A","i":1}],[{"flags":"111","moved":[42,90,98],"load":{"A":6,"C":3},"witness":"A","i":1},{"flags":"111","moved":[52,90,98],"load":{"D":3,"B":1,"A":4,"C":1},"witness":"A","i":2}],[{"flags":"111","moved":[6],"load":{"C":4,"B":5},"witness":"B","i":1},{"flags":"111","moved":[89],"load":{"C":2,"A":1,"D":1,"B":5},"witness":"B","i":3}],[{"flags":"111","moved":[12,17,92],"load":{"C":4,"B":1,"D":3,"A":1},"witness":"D","i":0}],[{"flags":"111","moved":[69,87],"load":{"D":2,"B":4,"C":2,"A":1},"witness":"D","i":3}],[{"flags":"111","moved":[28,46],"load":{"A":5,"D":2,"B":2,"C":0},"witness":"D","i":2}],[{"flags":"111","moved":[77,82],"load":{"C":3,"B":1,"A":3,"D":2},"witness":"D","i":2}],[{"flags":"111","moved":[3,96],"load":{"D":2,"B":3,"C":1,"A":3},"witness":"D","i":3}],[{"flags":"111","moved":[63,97],"load":{"B":5,"A":1,"C":1,"D":2},"witness":"D","i":0}],[{"flags":"111","moved":[64,83,84],"load":{"A":0,"B":5,"D":3,"C":1},"witness":"D","i":0}],[{"flags":"111","moved":[63,65,80],"load":{"B":2,"C":1,"A":3,"D":3},"witness":"D","i":1}],[{"flags":"111","moved":[14,47],"load":{"C":1,"D":2,"B":2,"A":4},"witness":"D","i":3}],[{"flags":"111","moved":[11,99],"load":{"D":2,"A":3,"B":1,"C":3},"witness":"D","i":0}],[{"flags":"111","moved":[60,87],"load":{"C":3,"A":2,"B":2,"D":2},"witness":"D","i":0}],[{"flags":"111","moved":[32,73],"load":{"B":4,"A":2,"C":1,"D":2},"witness":"D","i":3}],[{"flags":"111","moved":[16,79],"load":{"C":1,"D":2,"A":4,"B":2},"witness":"D","i":0}],[{"flags":"111","moved":[79,86],"load":{"C":5,"B":1,"A":1,"D":2},"witness":"D","i":1}],[{"flags":"111","moved":[54,61,70],"load":{"C":4,"A":1,"B":1,"D":3},"witness":"D","i":0}],[{"flags":"111","moved":[20,71],"load":{"A":1,"D":2,"C":2,"B":4},"witness":"D","i":0}],[{"flags":"111","moved":[35,41,94],"load":{"B":4,"A":0,"D":3,"C":2},"witness":"D","i":3}],[{"flags":"111","moved":[31,98],"load":{"D":2,"A":1,"C":2,"B":4},"witness":"D","i":0}]] as const;
const movedKeys=(p:Page)=>root(p).locator('.rd-parcels [data-moved="true"]').evaluateAll(nodes=>
  nodes.map(n=>Number(n.getAttribute("data-row")!.split(":")[0])));
for(let start=0;start<88;start+=6)test("Dispatch expanded route plans "+(start+13)+"–"+(Math.min(start+6,88)+12),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let j=start;j<Math.min(start+6,88);j++){
    const i=j+12;
    await chooseLevel(page,i);
    for(const [k,opt] of expanded[j].entries()){
      if(k)await hit(isMobile,menu(page,"重来"));
      await expect(root(page)).toHaveAttribute("data-board","ring-dispatch-"+(i+1));
      await expect(submit(page)).toBeDisabled();
      await hit(isMobile,choice(page,opt.i));
      expect(await movedKeys(page)).toEqual(opt.moved);
      for(const [owner,count] of Object.entries(opt.load))await expect(load(page,owner)).toHaveAttribute("data-count",String(count));
      await expect(goal(page,"witness")).toContainText("试算 "+opt.witness+" 站");
      if(!k)expect(await completed(page)).not.toContain(i);
      await hit(isMobile,submit(page));
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>completed(page)).toContain(i);
    }
  }
  expect(errors).toEqual([]);
});

async function proposal(page:Page,m:boolean,i:number,expected:readonly boolean[]){
  await hit(m,choice(page,i));await hit(m,submit(page));
  for(const [j,id] of ["moves","witness","load"].entries()){
    if(j<expected.length)await expect(goal(page,id)).toHaveAttribute("data-match",String(expected[j]));
  }
}
test("Advance into the expansion and retain original completion",async({page,isMobile})=>{
  await openGame(page,title);await chooseLevel(page,11);
  await proposal(page,isMobile,3,[true,true,true]);
  await hit(isMobile,menu(page,"下一关"));
  await expect(root(page)).toHaveAttribute("data-board","ring-dispatch-13");
  await proposal(page,isMobile,0,[true,false]);
  expect(await completed(page)).not.toContain(12);
  await hit(isMobile,choice(page,2));
  expect(await movedKeys(page)).toEqual([5,8,97,98]);
  await hit(isMobile,parcel(page,8));
  await expect(root(page).locator(".rd-address")).toHaveAttribute("data-equal","true");
  await hit(isMobile,parcel(page,97));
  await expect(root(page).locator(".rd-route")).toHaveAttribute("data-wrap","true");
  await expect(root(page).locator(".rd-address")).toContainText("标记 8，交给 D");
  await hit(isMobile,submit(page));
  await page.reload();
  await expect.poll(()=>completed(page)).toEqual([11,12]);
});
test("Remove a whole station, combine marker counts and accept two different paths",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,30);
  await proposal(page,isMobile,0,[true,false]);
  await hit(isMobile,choice(page,1));
  await expect(root(page).locator('.rd-station[data-owner="B"]')).toHaveCount(0);
  expect(await movedKeys(page)).toEqual([7,24,28]);
  await hit(isMobile,submit(page));
  await expect(root(page)).toHaveAttribute("data-won","true");
  await chooseLevel(page,48);
  await proposal(page,isMobile,0,[true,true,false]);
  await expect(load(page,"B")).toHaveAttribute("data-count","4");
  await expect(load(page,"B").locator("small")).toHaveText("14：3 · 83：1");
  await proposal(page,isMobile,1,[true,true,true]);
  await chooseLevel(page,81);
  await proposal(page,isMobile,1,[true,true,true]);
  expect(await movedKeys(page)).toEqual([6]);
  await expect(load(page,"B")).toHaveAttribute("data-count","5");
  await hit(isMobile,menu(page,"重来"));
  await proposal(page,isMobile,3,[true,true,true]);
  expect(await movedKeys(page)).toEqual([89]);
  await expect(load(page,"B")).toHaveAttribute("data-count","5");
});
test("Finale: independent decoys, exact landing, wrap and mobile layout",async({page,isMobile},info)=>{
  await openGame(page,title);await chooseLevel(page,99);
  await proposal(page,isMobile,1,[true,false,true]);
  await proposal(page,isMobile,2,[false,true,true]);
  await proposal(page,isMobile,3,[true,true,false]);
  await expect(load(page,"B")).toHaveAttribute("data-count","5");
  await expect(load(page,"B").locator("small")).toHaveText("35：1 · 81：4");
  await hit(isMobile,menu(page,"撤销"));
  await expect(choice(page,2)).toHaveAttribute("aria-pressed","true");
  await expect(goal(page,"load")).toHaveAttribute("data-match","");
  await hit(isMobile,choice(page,0));
  expect(await movedKeys(page)).toEqual([31,98]);
  await hit(isMobile,parcel(page,31));
  await expect(root(page).locator(".rd-address")).toHaveAttribute("data-equal","true");
  await expect(root(page).locator(".rd-address")).toContainText("标记 31，交给 D");
  await hit(isMobile,parcel(page,98));
  await expect(root(page).locator(".rd-route")).toHaveAttribute("data-wrap","true");
  await expect(root(page).locator(".rd-address")).toContainText("标记 3，交给 D");
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(root(page).locator(".rd-station")).toHaveCount(8);
    await root(page).locator(".rd-panel").screenshot({path:info.outputPath("finale-"+width+".png"),animations:"disabled"});
  }
  expect(await completed(page)).not.toContain(99);
  await hit(isMobile,submit(page));
  await expect(root(page)).toHaveAttribute("data-won","true");
  await expect.poll(()=>completed(page)).toContain(99);
});

test("Adjacent markers remain legible",async({page,isMobile},info)=>{
  test.skip(!isMobile,"Phone spacing check");
  await openGame(page,title);await chooseLevel(page,13);
  await hit(isMobile,choice(page,0));
  await page.setViewportSize({width:360,height:844});
  const spacing=await root(page).locator('.rd-station[data-at="32"] circle, .rd-station[data-at="36"] circle').evaluateAll(nodes=>{
    const [a,b]=nodes.map(n=>n.getBoundingClientRect());
    return Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)-(a.width+b.width)/2;
  });
  expect(spacing).toBeGreaterThanOrEqual(0);
  await root(page).locator(".rd-map").screenshot({path:info.outputPath("adjacent-360.png"),animations:"disabled"});
});
