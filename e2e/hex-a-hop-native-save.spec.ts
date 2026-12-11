import { expect, test, type Frame, type Page } from "@playwright/test";

const route = "/?game=hex-a-hop";
const first = "playgarden.hex-a-hop.v1.0";
const second = "playgarden.hex-a-hop.v1.1";
type DiskCommand = "initial" | "write" | "delete" | "read-error";

async function open(page:Page) {
  await page.bringToFront();
  await page.goto(route);
  await page.getByRole("button",{name:"打开原版地图"}).click();
  await expect(page.locator("[data-hex-ready=true]")).toBeVisible({timeout:45_000});
  return page.frames().find(f=>f.url().includes("/hex-a-hop/frame/"))!;
}

// Exercise the served bridge's close and unlink hooks inside its actual
// sandboxed frame. Native progress bytes are opaque to the host. A stub is
// necessary to force a read failure after a successful close, and also makes
// simultaneous requests reproducible without racing puzzle animations.
async function disk(frame:Frame, operation:DiskCommand, index:number, data:number[]=[]) {
  await frame.evaluate(({ operation,index,data })=>{
    const state = window as unknown as {
      playgardenHex: {
        mountDisk(fs:object, data:unknown):object;
      };
      diskFixture?: {
        close(stream: { node:string; flags:number }):void;
        unlink(path:string):void;
        bytes?:Uint8Array;
        fail:boolean;
      };
    };
    const path="/saves/.hex-a-hop/save"+(index+1)+".dat";
    if (operation==="initial") {
      const fs: NonNullable<typeof state.diskFixture> & Record<string,unknown> = {
        fail:false,
        mkdirTree:()=>{},
        writeFile:()=>{},
        getPath:(p:string)=>p,
        lookupPath:(p:string)=>({node:p}),
        close:()=>{},
        unlink:()=>{},
        readFile:()=>{
          if (fs.fail) throw new Error("simulated native read error");
          return fs.bytes;
        },
      };
      state.playgardenHex.mountDisk(fs,[]);
      state.diskFixture=fs;
      return;
    }
    const fs=state.diskFixture!;
    fs.bytes=new Uint8Array(data);
    fs.fail=operation==="read-error";
    if (operation==="delete") fs.unlink(path);
    else fs.close({node:path,flags:1});
  },{operation,index,data});
}
test("native slot compares inside a lock, preserves a newer file and separates close failure from unlink",async ({page,context},info)=>{
  if(info.project.name==="mobile") await page.setViewportSize({width:360,height:800});
  const b=await context.newPage();
  if(info.project.name==="mobile") await b.setViewportSize({width:360,height:800});
  const aFrame=await open(page);
  const bFrame=await open(b);
  await disk(aFrame,"initial",0);
  await disk(bFrame,"initial",0);
  const get=(key:string)=>page.evaluate(k=>localStorage.getItem(k),key);
  expect(await get(first)).toBeNull();

  await page.evaluate(k=>{
    void navigator.locks.request(k,()=>new Promise<void>(resolve=>{
      (window as unknown as {releaseSlot:()=>void}).releaseSlot=resolve;
    }));
  },first);
  await page.waitForFunction(()=>!!(window as unknown as {releaseSlot?:()=>void}).releaseSlot);
  await disk(aFrame,"write",0,[50,1]);
  await disk(aFrame,"write",0,[50,2]);
  expect(await get(first)).toBeNull();
  await page.evaluate(()=>(window as unknown as {releaseSlot:()=>void}).releaseSlot());
  await expect.poll(()=>get(first)).toBe("MgI=");

  await disk(bFrame,"write",0,[50,3]);
  const conflict=b.getByRole("alert");
  await expect(conflict).toContainText("已有更新的存档");
  await disk(bFrame,"delete",0);
  expect(await get(first)).toBe("MgI=");
  await disk(bFrame,"write",1,[50,4]);
  await expect.poll(()=>get(second)).toBe("MgQ=");
  await b.bringToFront();
  await conflict.scrollIntoViewIfNeeded();
  await info.attach("Slot conflict and native title", {body:await b.screenshot(),contentType:"image/png"});

  await disk(aFrame,"read-error",0);
  await expect(page.getByRole("alert")).toContainText("未能读取游戏内的存档");
  expect(await get(first)).toBe("MgI=");
  await disk(aFrame,"delete",0);
  await expect.poll(()=>get(first)).toBeNull();
  expect(await get(second)).toBe("MgQ=");

  // Runtime quota errors retain the requested bytes. A user's retry must
  // run the same compare before it can persist them.
  await page.evaluate(k=>{
    const native=Storage.prototype.setItem;
    let blocked=true;
    Storage.prototype.setItem=function(key,value) {
      if (key===k && blocked) {blocked=false;throw new DOMException("fixture","QuotaExceededError");}
      return native.call(this,key,value);
    };
  },first);
  await disk(aFrame,"write",0,[50,5]);
  await expect(page.getByRole("alert")).toContainText("尚未保存");
  expect(await get(first)).toBeNull();
  await page.bringToFront();
  await page.getByRole("button",{name:"重试保存"}).click();
  await expect.poll(()=>get(first)).toBe("MgU=");
  await expect(page.getByRole("alert")).toHaveCount(0);
});
