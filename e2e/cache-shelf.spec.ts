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

const expansion=[[[3,"fifo",4,"MHHMMHHHHMH","---------C-"]],[[2,"lru",4,"MMHMHHMH","---A--C-"]],[[3,"lru",4,"MMMHHMHHH","-----B---"]],[[2,"fifo",5,"MMHMHHHMHM","---A---C-D"]],[[3,"fifo",4,"MHHMHMHHMH","--------A-"]],[[2,"lru",6,"MHMHHMMMMH","-----DABD-"]],[[3,"lru",5,"MMHHMHHMHM","-------C-A"]],[[2,"fifo",5,"MHMMMHMH","---DB-C-"]],[[3,"fifo",6,"MMMHMHMM","----B-CA"]],[[2,"lru",5,"MMMHMHHHHM","--D-A----B"]],[[3,"lru",6,"MHMMHMHMHM","-----B-D-C"]],[[2,"fifo",9,"MMMHMHMMMMM","--A-D-CABDA"]],[[3,"fifo",5,"MMMMHMHH","---B-D--"]],[[2,"lru",4,"MHMHHHMM","------CD"]],[[3,"lru",6,"MMHMHMMHM","-----BD-A"]],[[2,"fifo",5,"MMMHHHHHMMH","--C-----BA-"]],[[3,"fifo",6,"MMMHMMHMHHH","----EC-A---"]],[[3,"fifo",9,"MHMMHHMMMMHMM","------BACE-BD"]],[[3,"fifo",6,"MMMMHMMHHHHHH","---A-BD------"]],[[2,"fifo",8,"MMMMMMHMMH","--ABCD-BE-"]],[[3,"fifo",8,"MHMHMMMMHHHMM","-----BDE---CB"]],[[2,"fifo",7,"MMMHMMMHHMH","--B-AED--B-"]],[[4,"fifo",6,"MMMHHMHHMMHH","--------CD--"]],[[3,"fifo",7,"MMMMHHHMMM","---A---BCE"]],[[3,"fifo",8,"MMMMMHMHMMHH","---CA-E-BD--"]],[[3,"fifo",8,"MMHMHMMHMMHM","-----CB-EA-C"]],[[3,"fifo",6,"MMMHHMHHMHMH","-----E--B-A-"]],[[3,"fifo",6,"MMMMHHHMMHHH","---E---DA---"]],[[3,"fifo",6,"MMMHHMHHMMHH","-----C--EB--"]],[[2,"fifo",7,"MMMHMMHMHMHH","--C-ED-A-B--"]],[[4,"fifo",6,"MMMHHHMHMHHM","--------D--B"]],[[3,"fifo",7,"MMMMMHMMHHH","---AE-CB---"]],[[3,"fifo",6,"MHMHMMHMMHHH","-----D-AE---"]],[[3,"fifo",7,"MMMHHMMHMMH","-----EB-AC-"]],[[4,"fifo",6,"MMMHMHHHHHHMM","-----------AC"]],[[3,"fifo",5,"MMHMHHHHHMM","---------BA"]],[[3,"fifo",5,"MMHMHHHHMHHHHM","--------E----B"]],[[3,"lru",8,"MMHMHHMHHMMMM","------A--CEBA"]],[[2,"fifo",7,"MMHHMMHMHMHHMH","----ED-B-E--C-"]],[[3,"fifo",6,"MMMHHHMHHHMHM","------D---A-E"]],[[3,"lru",8,"MMMHHHHMMMHHMMH","-------EAB--DC-"]],[[2,"lru",9,"MMMHMHMHMMHMHHM","--E-A-E-AD-A--B"]],[[4,"lru",6,"MMHMHHHHMHMHHMH","----------A--D-"]],[[3,"fifo",7,"MMHMHMHHHHHMMHM","-----B-----DA-E"]],[[4,"fifo",7,"MMMHMHMHMHHM","------A-D--B"]],[[2,"fifo",9,"MMMHHHMMMMMHMHH","--D---ACBAD-E--"]],[[3,"lru",8,"MMHMMHHHMHMMHMH","----E---D-BE-D-"]],[[3,"fifo",7,"MMHMMMHHHMMH","----DA---CB-"]],[[2,"fifo",8,"MMMHMHMHMHMM","--E-C-B-E-AC"]],[[3,"lru",8,"MMMHHMHHHMMHMM","-----D---BE-DB"]],[[3,"lru",7,"MMMHMHHMMHHMHH","----C--AD--B--"]],[[3,"fifo",5,"MMMHHHHHMHHMH","--------D--C-"]],[[4,"fifo",7,"MMMMHHHHHMMHM","---------CB-A"]],[[3,"lru",6,"MMHMHHHHHMMMHHH","---------DBA---"]],[[4,"fifo",9,"MMMMMMHMHHMHM","----AE-B--D-C"]],[[3,"lru",5,"MMHHMHHHMHMH","--------D-A-"]],[[3,"fifo",8,"MMMHMMMHHHMHMHHH","----EBD---C-E---"],[4,"lru",8,"MMMHMHMHHHMHMMHH","------D---B-AC--"]],[[3,"lru",7,"MHMHMHHMHHMHMMHHH","-------A--E-BD---"],[4,"fifo",7,"MHMHMHHMHHMHHMMHH","----------B--EA--"]],[[3,"lru",7,"MMMHHMHHHMMHMH","-----C---DA-E-"],[4,"fifo",7,"MMMHHMHHHHMHMM","----------A-CD"]],[[3,"lru",7,"MMMHHHMMMHMHHHHHH","------ECD-A------"],[4,"fifo",7,"MMMHHHMHMHMHHMHHH","--------D-E--C---"]],[[3,"lru",7,"MMHHMMHMHHHMMHH","-----B-E---BA--"],[4,"fifo",7,"MMHHMMHHHHHMMHM","-----------BD-E"]],[[3,"fifo",8,"MMMHMHHHHMHMHHMM","----C----A-B--DC"],[4,"lru",8,"MMMHMHHHHHHMHMMM","-----------D-ABE"]],[[3,"fifo",7,"MMMMMHHHMHMHHH","---DC---A-E---"],[4,"lru",7,"MMMMHHHHMHMMHH","--------C-DE--"]],[[3,"lru",6,"MMHHMHHMMHHMHHH","-------DB--E---"],[4,"fifo",6,"MMHHMHHMHHHMHMH","-----------A-D-"]],[[3,"fifo",7,"MMMHMMHHHHMHMHHH","----ED----C-B---"],[4,"lru",7,"MMMHMHHHHHMHMMHH","----------D-EC--"]],[[3,"lru",6,"MMMHHHHHMHHMMHHH","--------C--DE---"],[4,"fifo",6,"MMMHHHHHMHHMHHHM","-----------A---E"]],[[3,"lru",7,"MMHHMMHHMHHHMMHH","-----C--E---DB--"],[4,"fifo",7,"MMHHMMHHMHHHHMMH","--------D----CE-"]],[[3,"lru",8,"MMHMMHMHHMMMHHH","----D-C--BEA---"],[4,"fifo",8,"MMHMMHMHMMMHHHH","------A-DCB----"]],[[3,"lru",7,"MHMHMMHHMHMMHHHHH","-----C--B-DA-----"],[4,"fifo",7,"MHMHMMHHMHHMHMHHH","--------D--C-A---"]],[[2,"lru",9,"MMHMHMMHHMMHMHMH","---B-ED--CE-B-E-"],[3,"fifo",9,"MMHMHMHHHMMHMHMM","-----B---DE-C-AB"]],[[3,"lru",8,"MMHMMHHMMMHHMH","----C--EBD--B-"],[4,"fifo",8,"MMHMMHHMHMHMMH","-------B-C-DE-"]],[[3,"lru",7,"MMMMHHMHHMHHHHHMH","---D--E--C-----E-"],[4,"fifo",7,"MMMMHHMHHHHHHHHMM","------D--------AC"]],[[4,"fifo",13,"MMMMMHHMMMMMMMMH","----E--ABCDEABC-"]],[[4,"fifo",11,"MHMMMHHMMMMMMMHH","-------ABCDEAB--"]],[[4,"fifo",12,"MMMMMHHMMMMMMMH","----E--ABCDEAB-"]],[[4,"fifo",10,"MMMMHHMMMMMMHH","------ABCDEA--"]],[[4,"fifo",10,"MMMMHHMMMMMMHHHHHH","------ABCDEA------"]],[[4,"fifo",10,"MHMMMHHMMMHMMMHH","-------ABC-DEA--"]],[[4,"fifo",10,"MMMMHHMMMHMMMHHHH","------ABC-DEA----"]],[[4,"fifo",11,"MMMMHHMMMMMMHMH","------ABCDEA-B-"]],[[4,"fifo",11,"MMMMHHMMMMMMMH","------ABCDEAB-"]],[[4,"fifo",10,"MMMMHHMMMMMMHHHHH","------ABCDEA-----"]],[[4,"fifo",10,"MMMMHHMMMMMMHH","------ABCDEA--"]],[[4,"fifo",12,"MMMMHHMMMMMMHHHHMM","------ABCDEA----BC"]],[[4,"fifo",11,"MMMMHHMMMMMMHHM","------ABCDEA--B"]],[[4,"fifo",12,"MMMMHHMMMMMMMM","------ABCDEABC"]],[[4,"fifo",10,"MMMMHHMMMMMHMHHHH","------ABCDE-A----"]],[[4,"fifo",15,"MMMMMMHHMMMHMMMMMMH","----DE--ABC-DEABCD-"]]] as const;

for(let start=0;start<88;start+=6)test("Reconstruct expanded logs "+(start+13)+"–"+(Math.min(start+6,88)+12),async({page,isMobile})=>{
  const errors=captureErrors(page);
  await openGame(page,title);
  for(let j=start;j<Math.min(start+6,88);j++){
    const level=j+12;
    await chooseLevel(page,level);
    for(const [k,[cap,policy,misses,history,victims]] of expansion[j].entries()){
      if(k)await menu(page,isMobile,"重来");
      await expect(root(page)).toHaveAttribute("data-board","cache-shelf-"+(level+1));
      await config(page,isMobile,cap,policy);
      await expect(button(page,"提交配置")).toBeDisabled();
      await trigger(page,isMobile,"到末尾");
      await expect(clue(page,"misses")).toContainText("实际 "+misses+" 次");
      await expect(log(page)).toHaveAttribute("data-victim",victims.at(-1)==="-"?"":victims.at(-1)!);
      const sequence=await root(page).locator(".cs-strip li").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-result")==="命中"?"H":"M").join(""));
      expect(sequence).toBe(history);
      if(!k)expect(await completed(page)).not.toContain(level);
      await trigger(page,isMobile,"提交配置");
      await expect(root(page)).toHaveAttribute("data-won","true");
      await expect.poll(()=>completed(page)).toContain(level);
    }
  }
  expect(errors).toEqual([]);
});

async function checkCandidate(page:Page,mobile:boolean,cap:number,policy:string,misses:number,countOK:boolean,markerOK?:boolean){
  await config(page,mobile,cap,policy);
  await expect(replay(page)).toHaveAttribute("data-step","0");
  await expect(shelf(page)).toHaveAttribute("data-shelf","");
  await expect(button(page,"提交配置")).toBeDisabled();
  await trigger(page,mobile,"到末尾");
  await expect(clue(page,"misses")).toContainText("实际 "+misses+" 次");
  await trigger(page,mobile,"提交配置");
  await expect(clue(page,"misses")).toHaveAttribute("data-match",String(countOK));
  if(markerOK!==undefined)await expect(clue(page,"marker")).toHaveAttribute("data-match",String(markerOK));
}

test("Advance from level 12 and reset replay when a policy changes",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,11);
  await checkCandidate(page,isMobile,4,"fifo",12,true,true);
  await menu(page,isMobile,"下一关");
  await expect(root(page)).toHaveAttribute("data-board","cache-shelf-13");
  await checkCandidate(page,isMobile,3,"lru",5,false);
  expect(await completed(page)).not.toContain(12);
  await checkCandidate(page,isMobile,3,"fifo",4,true);
  await page.reload();
  await expect.poll(()=>completed(page)).toEqual([11,12]);
});

test("Equal totals, independent goal failures and different valid reconstructions",async({page,isMobile})=>{
  await openGame(page,title);
  await chooseLevel(page,28);
  await checkCandidate(page,isMobile,4,"fifo",6,true,false);
  await checkCandidate(page,isMobile,2,"fifo",7,false,true);
  await checkCandidate(page,isMobile,3,"fifo",6,true,true);
  await chooseLevel(page,48);
  await checkCandidate(page,isMobile,3,"lru",5,true,false);
  await checkCandidate(page,isMobile,2,"fifo",7,false,true);
  await checkCandidate(page,isMobile,3,"fifo",5,true,true);
  await chooseLevel(page,68);
  await checkCandidate(page,isMobile,4,"fifo",8,true,false);
  await checkCandidate(page,isMobile,3,"fifo",8,true,true);
  await trigger(page,isMobile,"上一步");
  await expect(replay(page)).toHaveAttribute("data-step","15");
  await expect(root(page)).toHaveAttribute("data-won","true");
  await trigger(page,isMobile,"下一步");
  await expect(replay(page)).toHaveAttribute("data-step","16");
  await menu(page,isMobile,"重来");
  await checkCandidate(page,isMobile,4,"lru",8,true,true);
  await expect.poll(()=>completed(page)).toContain(68);
});

test("Nineteen-request finale: adding a FIFO slot increases misses by two",async({page,isMobile},info)=>{
  await openGame(page,title);
  await chooseLevel(page,99);
  await checkCandidate(page,isMobile,3,"fifo",13,false,false);
  await checkCandidate(page,isMobile,3,"lru",15,true,false);
  await checkCandidate(page,isMobile,4,"lru",12,false,true);
  expect(await completed(page)).not.toContain(99);
  await config(page,isMobile,4,"fifo");
  for(let j=0;j<7;j++)await trigger(page,isMobile,"下一步");
  await expect(log(page)).toHaveAttribute("data-hit","true");
  await expect(root(page).locator('.cs-strip [data-mark="true"]')).toHaveAttribute("data-result","命中");
  await menu(page,isMobile,"撤销");
  await expect(replay(page)).toHaveAttribute("data-step","6");
  await trigger(page,isMobile,"下一步");
  await trigger(page,isMobile,"到末尾");
  await expect(clue(page,"misses")).toContainText("实际 15 次");
  if(isMobile)for(const width of [360,390]){
    await page.setViewportSize({width,height:844});
    const boxes=await root(page).locator(".cs-strip li").evaluateAll(nodes=>nodes.map(n=>{
      const r=n.getBoundingClientRect();return {w:r.width,y:r.y,fit:n.scrollWidth<=n.clientWidth};
    }));
    expect(boxes).toHaveLength(19);
    expect(new Set(boxes.map(b=>b.y)).size).toBe(3);
    expect(boxes.every(b=>b.w>20&&b.fit)).toBe(true);
    const sizes=await root(page).locator("button").evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect()));
    expect(sizes.every(({width:w,height:h})=>w>=44&&h>=44)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await root(page).locator(".cs-panel").screenshot({path:info.outputPath("finale-"+width+".png"),animations:"disabled"});
  }
  await trigger(page,isMobile,"提交配置");
  await expect(clue(page,"misses")).toHaveAttribute("data-match","true");
  await expect(clue(page,"marker")).toHaveAttribute("data-match","true");
  await expect.poll(()=>completed(page)).toContain(99);
});
