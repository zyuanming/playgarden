import {expect,test,type Page} from "@playwright/test";
import {captureErrors,chooseLevel,openGame} from "./helpers";
import {STORAGE_KEY} from "../src/lib/progress";

const title="缓存书架", root=(p:Page)=>p.locator(".cache-shelf");
const button=(p:Page,s:string)=>root(p).getByRole("button",{name:s,exact:true});
const trigger=(p:Page,m:boolean,s:string)=>m?button(p,s).tap():button(p,s).press("Enter");
const menu=(p:Page,m:boolean,s:string)=>{
  const b=p.getByRole("button",{name:s,exact:true});return m?b.tap():b.press("Enter");
};
const shelf=(p:Page)=>root(p).locator(".cs-shelf"), log=(p:Page)=>root(p).locator(".cs-log");
const replay=(p:Page)=>root(p).locator(".cs-replay");
const clue=(p:Page,s:string)=>root(p).locator('[data-goal="'+s+'"]');
const completed=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)??"{}").completed?.["cache-shelf"]??[],STORAGE_KEY);
async function config(p:Page,m:boolean,cap:number,policy:string){
  for(const label of [cap+" 格",policy.toUpperCase()])
    if(await button(p,label).getAttribute("aria-pressed")!=="true")await trigger(p,m,label);
}
const passing=[[{"cap":2,"policy":"fifo","misses":2,"history":"MMHH","victims":"----","shelves":["A","AB","AB","AB"],"pass":true}],[{"cap":2,"policy":"lru","misses":5,"history":"MMHMMM","victims":"---BAC","shelves":["A","AB","BA","AC","CB","BA"],"pass":true}],[{"cap":2,"policy":"fifo","misses":5,"history":"MMHMMHMH","victims":"---CA-B-","shelves":["C","CA","CA","AB","BC","BC","CD","CD"],"pass":true}],[{"cap":2,"policy":"fifo","misses":4,"history":"MMHMHHHM","victims":"---D---C","shelves":["D","DC","DC","CA","CA","CA","CA","AD"],"pass":true}],[{"cap":2,"policy":"fifo","misses":5,"history":"MMHMHMMH","victims":"---C-BD-","shelves":["C","CB","CB","BD","BD","DC","CB","CB"],"pass":true}],[{"cap":2,"policy":"fifo","misses":6,"history":"MMMHHMMHHM","victims":"--D--EA--D","shelves":["D","DE","EA","EA","EA","AD","DC","DC","DC","CE"],"pass":true},{"cap":2,"policy":"lru","misses":6,"history":"MMMHHMMHHM","victims":"--D--AE--C","shelves":["D","DE","EA","AE","AE","ED","DC","CD","CD","DE"],"pass":true}],[{"cap":3,"policy":"fifo","misses":8,"history":"MMMMHHMMMM","victims":"---D--ABCE","shelves":["D","DA","DAB","ABC","ABC","ABC","BCE","CEA","EAB","ABD"],"pass":true}],[{"cap":3,"policy":"fifo","misses":6,"history":"MMMHMHHMMH","victims":"----A--DE-","shelves":["A","AD","ADE","ADE","DEB","DEB","DEB","EBC","BCD","BCD"],"pass":true}],[{"cap":2,"policy":"lru","misses":9,"history":"MMMMMHMMMHHM","victims":"--BEC-ABD--A","shelves":["B","BE","EC","CB","BA","AB","BD","DA","AC","CA","AC","CE"],"pass":true}],[{"cap":2,"policy":"lru","misses":7,"history":"MMHMMMHMHHMH","victims":"---CEB-A--D-","shelves":["C","CE","CE","EB","BC","CA","AC","CD","DC","DC","CE","EC"],"pass":true},{"cap":4,"policy":"fifo","misses":7,"history":"MMHMHMHMMHMH","victims":"-------CE-B-","shelves":["C","CE","CE","CEB","CEB","CEBA","CEBA","EBAD","BADC","BADC","ADCE","ADCE"],"pass":true}],[{"cap":3,"policy":"fifo","misses":7,"history":"MHMHMHHMHMMM","victims":"-------E-CDA","shelves":["E","E","EC","EC","ECD","ECD","ECD","CDA","CDA","DAE","AEC","ECD"],"pass":true}],[{"cap":4,"policy":"fifo","misses":12,"history":"MMMMMHHMMMMMMMH","victims":"----E--ABCDEAB-","shelves":["E","EA","EAB","EABC","ABCD","ABCD","ABCD","BCDE","CDEA","DEAB","EABC","ABCD","BCDE","CDEA","CDEA"],"pass":true}]] as const;
for(let i=0;i<12;i+=3)test("Reconstruct the logs "+(i+1)+"–"+(i+3),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let j=i;j<i+3;j++){
    for(const [k,opt] of passing[j].entries()){
      await chooseLevel(page,j);
      if(k)await menu(page,isMobile,"重来");
      await expect(root(page)).toHaveAttribute("data-board","cache-shelf-"+String(j+1).padStart(2,"0"));
      await config(page,isMobile,opt.cap,opt.policy);
      await expect(button(page,"提交配置")).toBeDisabled();
      await trigger(page,isMobile,"到末尾");
      await expect(shelf(page)).toHaveAttribute("data-shelf",opt.shelves.at(-1)!);
      await expect(clue(page,"misses")).toContainText("实际 "+opt.misses+" 次");
      const sequence=await root(page).locator(".cs-strip li").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-result")==="命中"?"H":"M").join(""));
      expect(sequence).toBe(opt.history);
      if(!k)expect(await completed(page)).not.toContain(j);
      await trigger(page,isMobile,"提交配置");
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>completed(page)).toContain(j);
    }
  }
  expect(errors).toEqual([]);
});

test("ABACBA distinguishes a hit under LRU from FIFO",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,1);
  if(!isMobile){
    await button(page,"FIFO").focus();
    await page.keyboard.press("Tab");
    await expect(button(page,"LRU")).toBeFocused();
  }
  await config(page,isMobile,2,"lru");
  for(let i=0;i<3;i++)await trigger(page,isMobile,"下一步");
  await expect(log(page)).toHaveAttribute("data-hit","true");
  await expect(shelf(page)).toHaveAttribute("data-shelf","BA");
  await trigger(page,isMobile,"下一步");
  await expect(log(page)).toHaveAttribute("data-victim","B");
  await expect(shelf(page)).toHaveAttribute("data-shelf","AC");
  await menu(page,isMobile,"撤销");
  await expect(replay(page)).toHaveAttribute("data-step","3");
  await expect(shelf(page)).toHaveAttribute("data-shelf","BA");
  await config(page,isMobile,2,"fifo");
  await expect(replay(page)).toHaveAttribute("data-step","0");
  await expect(shelf(page)).toHaveAttribute("data-shelf","");
  for(let i=0;i<3;i++)await trigger(page,isMobile,"下一步");
  await expect(log(page)).toHaveAttribute("data-hit","true");
  await expect(shelf(page)).toHaveAttribute("data-shelf","AB");
  await trigger(page,isMobile,"下一步");
  await expect(log(page)).toHaveAttribute("data-victim","A");
  await expect(shelf(page)).toHaveAttribute("data-shelf","BC");
  await trigger(page,isMobile,"上一步");
  await expect(shelf(page)).toHaveAttribute("data-shelf","AB");
});

test("Two goals reject separate near misses before the FIFO anomaly passes",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,2);
  await config(page,isMobile,3,"fifo");
  await trigger(page,isMobile,"到末尾");
  await trigger(page,isMobile,"提交配置");
  await expect(clue(page,"misses")).toHaveAttribute("data-match","true");
  await expect(clue(page,"marker")).toHaveAttribute("data-match","false");
  await chooseLevel(page,11);
  for(const [cap,policy,misses,hit,matchCount,matchMarker] of [
    [3,"fifo",11,false,false,false],[3,"lru",12,false,true,false],[4,"lru",10,true,false,true],
  ] as const){
    await config(page,isMobile,cap,policy);
    await expect(replay(page)).toHaveAttribute("data-step","0");
    await trigger(page,isMobile,"到末尾");
    await expect(clue(page,"misses")).toContainText("实际 "+misses+" 次");
    await expect(clue(page,"marker")).toContainText(hit?"实际 命中":"实际 未命中");
    await trigger(page,isMobile,"提交配置");
    await expect(clue(page,"misses")).toHaveAttribute("data-match",String(matchCount));
    await expect(clue(page,"marker")).toHaveAttribute("data-match",String(matchMarker));
    expect(await completed(page)).not.toContain(11);
  }
  await config(page,isMobile,4,"fifo");
  for(let i=0;i<6;i++)await trigger(page,isMobile,"下一步");
  await expect(root(page).locator('.cs-strip [data-mark="true"]')).toHaveAttribute("data-result","命中");
  await expect(shelf(page)).toHaveAttribute("data-shelf","ABCD");
  await trigger(page,isMobile,"到末尾");
  await expect(clue(page,"misses")).toContainText("实际 12 次");
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(root(page).locator(".cs-strip li")).toHaveCount(15);
    await root(page).locator(".cs-panel").screenshot({path:info.outputPath("cache-"+width+".png"),animations:"disabled"});
  }
  expect(await completed(page)).not.toContain(11);
  await trigger(page,isMobile,"提交配置");
  await expect(clue(page,"misses")).toHaveAttribute("data-match","true");
  await expect(clue(page,"marker")).toHaveAttribute("data-match","true");
  await expect.poll(()=>completed(page)).toContain(11);
  await page.reload();
  await expect.poll(()=>completed(page)).toContain(11);
});
