// SPDX-License-Identifier: GPL-3.0-only
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureErrors, chooseLevel, openGame } from "./helpers";
import { STORAGE_KEY } from "../src/lib/progress";

const id = "fft-butterfly-workbench", title = "蝶形调试台";
const root = (p:Page)=>p.locator(".butterfly-workbench");
const button = (p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const hit = (mobile:boolean,el:Locator)=>mobile?el.tap():el.press("Enter");
const card = (p:Page,k:number)=>root(p).locator('[data-card-option="'+k+'"]');
const run = (p:Page)=>root(p).locator(".bw-run");
const result = (p:Page,s:string)=>expect(root(p)).toHaveAttribute("data-result",s);
const direct = (p:Page,k:number)=>p.goto("/?game="+id+"&level="+k);
const states = (p:Page)=>root(p).locator("[data-check]").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-state")));
const retained = (p:Page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)??"{}").completed?.["fft-butterfly-workbench"]??[],STORAGE_KEY);
const solve = async (p:Page,mobile:boolean,k:number) => {
  await hit(mobile,card(p,k));
  await hit(mobile,run(p));
  if (await run(p).innerText() === "核对输出" && await root(p).getAttribute("data-result") === "pending")
    await hit(mobile,run(p));
};

test("campaign entry, wrong wiring, partial save, and all twelve unique correct cards",async ({page,isMobile})=>{
  const errors = captureErrors(page);
  await openGame(page,title);
  await expect(root(page)).toHaveAttribute("data-level","1");
  await solve(page,isMobile,1);
  await result(page,"fail");
  if (!isMobile) {
    await card(page,1).press("ArrowRight");
    await expect(card(page,2)).toBeFocused();
  } else await hit(isMobile,card(page,2));
  await hit(isMobile,run(page));
  await expect(root(page).locator(".bw-branches")).toHaveText(/偶位输入13奇位输入24/);
  await hit(isMobile,button(page,"下一对"));
  await expect(root(page).locator(".bw-wiring")).toContainText("W × O = 0 + 2i");
  await page.reload();
  await openGame(page,title);
  await expect(root(page)).toHaveAttribute("data-stage","1");
  await expect(root(page)).toHaveAttribute("data-card","2");
  await expect(root(page).locator(".bw-pager")).toContainText("第 1 对");
  await hit(isMobile,run(page));
  await result(page,"pass");
  await expect.poll(()=>retained(page)).toContain(0);
  await hit(isMobile,button(page,"下一关"));
  await expect(root(page)).toHaveAttribute("data-level","2");

  for (const [i,k] of [3,2,2,3,1,3,3,3,2,3,3].entries()) {
    if(i) await chooseLevel(page,i+1);
    await solve(page,isMobile,k);
    await result(page,"pass");
    await expect.poll(()=>retained(page)).toContain(i+1);
  }
  expect(errors).toEqual([]);
});
test("direct L4, equal power then opposite arrows at phone width",async ({page,isMobile},info)=>{
  if (isMobile) await page.setViewportSize({width:360,height:820});
  const errors = captureErrors(page);
  await direct(page,4);
  await expect(root(page)).toHaveAttribute("data-level","4");
  await hit(isMobile,run(page));
  await result(page,"fail");
  await expect(root(page).locator(".bw-powers b")).toHaveText(["8","8"]);
  await solve(page,isMobile,3);
  await result(page,"fail");
  await expect(root(page).locator(".bw-scope b")).toHaveText(["10","10"]);
  await solve(page,isMobile,2);
  await result(page,"pass");
  await expect(root(page).locator(".bw-scope b")).toHaveText(["−2 + 2i","−2 − 2i"]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (isMobile) await page.screenshot({path:info.outputPath("fft-phone-level4.png"),fullPage:true,animations:"disabled"});
  expect(errors).toEqual([]);
});
test("L7 and L12 separate valid numerical results from cost and wiring errors",async ({page,isMobile},info)=>{
  await direct(page,7);
  await expect(root(page)).toHaveAttribute("data-level","7");
  for(const [k,cost] of [[1,64],[2,24]]) {
    await solve(page,isMobile,k);
    await result(page,"fail");
    expect(await states(page)).toEqual(["pass","fail"]);
    await expect(root(page).locator('[data-check="2"]')).toContainText(String(cost));
  }
  await solve(page,isMobile,3);
  await result(page,"pass");
  await direct(page,12);
  await expect(root(page)).toHaveAttribute("data-level","12");
  for (const [k,checks] of [[1,["fail","pass","pass"]],[2,["pass","pass","fail"]],[4,["pass","fail","pass"]]] as const) {
    await solve(page,isMobile,k);
    await result(page,"fail");
    expect(await states(page)).toEqual(checks);
  }
  await solve(page,isMobile,3);
  await result(page,"pass");
  await expect(root(page).locator('[data-check="1"]')).toContainText("−0.586 + 6.657i");
  await expect(root(page).locator('[data-check="2"]')).toContainText("3 − 4i");
  expect(await states(page)).toEqual(["pass","pass","pass"]);
  if (isMobile) await page.screenshot({path:info.outputPath("fft-phone-level12.png"),fullPage:true,animations:"disabled"});
});
