import { expect, test } from "@playwright/test";

const route = "/?game=hex-a-hop";
const solution = "EWWEEDDDDDDDAAAAAAAQQWWEEEDDAAWAS";
const file = "Levels\\0_green\\triangular.lev";
const slot = "playgarden.hex-a-hop.v1.";
function nativeProgress(save: string | null) {
  const bytes=Buffer.from(save??"", "base64");
  if (bytes.length<45 || bytes[0]!==50) return {percent:-1, first:null, unlocked:0};
  let at=45, first:null | {moves:number;score:number}=null, unlocked=0;
  while(at+2<=bytes.length) {
    const length=bytes.readUInt16LE(at); at+=2;
    if (at+length+88>bytes.length) break;
    const name=bytes.toString("ascii",at,at+length);at+=length;
    const moves=bytes.readUInt32LE(at), score=bytes.readUInt32LE(at+4);
    if(bytes.readUInt32LE(at+84)>0) unlocked++;
    if (name===file) first={moves,score};
    at+=88+moves;
  }
  return {percent:bytes.readUInt32LE(9),first,unlocked};
}

test("native map, par clear, undo, separated slot and reload", async ({page},testInfo) => {
  test.setTimeout(300_000); // Native SDL caps its elapsed game step during slow trace rendering.
  const mobile=testInfo.project.name==="mobile";
  if(mobile) await page.setViewportSize({width:360,height:800});
  const offsite:string[]=[];
  const errors:string[]=[];
  page.on("request",r=>{if(/^https?:/.test(r.url()) && !r.url().startsWith("http://127.0.0.1:4173/"))offsite.push(r.url());});
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(() => {
    // The frame uses the exact Emscripten SDL build. Count only actual audio
    // playback with an available decoded sample, not a requested raw Ogg file.
    if (!globalThis.AudioBufferSourceNode) return;
    const stats = {decodedStarts:0};
    Object.assign(window,{__hexAudioStats:stats});
    const native=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args) {
      if (this.buffer && this.context.state==="running") stats.decodedStarts++;
      return native.apply(this,args);
    };
  });
  const readSlot=(i:number)=>page.evaluate(key=>localStorage.getItem(key),slot+i);
  await page.goto(route);
  const frame=page.frameLocator("iframe[title='Hex-a-Hop 原版战役']");
  const canvas=frame.locator("canvas");
  const start=async()=>{
    await page.getByRole("button",{name:"打开原版地图"}).click();
    await expect(page.locator("[data-hex-ready='true']")).toBeVisible({timeout:35_000});
    await expect(canvas).toBeVisible();
    if (!mobile) await canvas.focus();
    await page.waitForTimeout(1800); // original title fade/native input readiness
  };
  const press=async(key:string,ms=820) => {
    if(mobile) {
      const name=key.length===1 ? "Key"+key.toUpperCase() : key;
      const button=frame.locator(`button[data-key="${name}"]`);
      const b=await button.boundingBox();
      if(!b || b.y<0 || b.y+b.height>800) {
        await button.tap();
      } else {
        await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
      }
    } else {
      await page.keyboard.press(key,{delay:55});
    }
    if(ms) await page.waitForTimeout(ms);
  };
  await start();
  await press("Enter",5000);  // original title → hex-tile wipe → hint stack
  await press("Enter",1150); // Basic controls
  await press("Enter",1150); // Objective
  const screen=()=>canvas.screenshot({timeout:10000});
  const before = await screen();
  await press("e",900);
  const moved = await screen();
  expect(moved.equals(before)).toBe(false);
  await press("u",900);
  expect(await readSlot(0)).toBeNull();
  await testInfo.attach("Triangular original playfield", {body:await screen(),contentType:"image/png"});

  // Pause is a real engine-clock freeze, not a covering menu.
  await page.getByRole("button",{name:"暂停",exact:true}).click();
  await expect(frame.locator("[data-key='KeyE']")).toBeDisabled();
  const native=page.frames().find(f=>f.url().includes("/hex-a-hop/frame/"))!;
  const t=await native.evaluate(()=>performance.now());
  await page.waitForTimeout(400);
  expect(Math.abs((await native.evaluate(()=>performance.now()))-t)).toBeLessThan(8);
  await page.locator(".game-toolbar").getByRole("button",{name:"继续",exact:true}).click();
  await expect(frame.locator("[data-key='KeyE']")).toBeEnabled();
  if (!mobile) await canvas.focus();
  for(const key of solution) await press(key.toLowerCase());
  await expect.poll(async()=>nativeProgress(await readSlot(0)).first,{timeout:65_000})
    .toEqual({moves:33,score:33});
  expect(await readSlot(1)).toBeNull();
  await testInfo.attach("Native clear dialog", {body:await screen(),contentType:"image/png"});
  await expect.poll(()=>native.evaluate(()=> (window as unknown as {__hexAudioStats:{decodedStarts:number}}).__hexAudioStats.decodedStarts)).toBeGreaterThan(0);
  await press("Enter",2050);
  await expect.poll(async()=>nativeProgress(await readSlot(0)).percent,{timeout:35_000}).toBe(1);
  const disk=await readSlot(0);
  expect(nativeProgress(disk).unlocked).toBeGreaterThan(1);
  expect(nativeProgress(disk).unlocked).toBeLessThan(100);
  await testInfo.attach("Native unlocked map", {body:await canvas.screenshot(),contentType:"image/png"});
  await page.reload();
  await start();
  await press("Enter",2200); // the title's first choice is now Continue Game 1
  expect(nativeProgress(await readSlot(0))).toEqual(nativeProgress(disk));
  expect(await readSlot(1)).toBeNull();
  const persisted=await readSlot(0);
  await testInfo.attach("Native map after reload", {body:await canvas.screenshot(),contentType:"image/png"});

  await page.getByRole("button",{name:"停止原版"}).click();
  await expect(page.locator("iframe[title='Hex-a-Hop 原版战役']")).toHaveCount(0);
  expect(await readSlot(0)).toBe(persisted);
  expect(offsite).toEqual([]);
  expect(errors).toEqual([]);
});
