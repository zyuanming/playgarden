// SPDX-License-Identifier: GPL-3.0-only
// Only this allowlisted bridge can move assets and the four original save files
// across the opaque frame. No engine storage or fetch runs inside the frame.
(() => {
  "use strict";
  const session = new URLSearchParams(location.search).get("session");
  const parentOrigin = new URL(location.href).origin;
  // SDL's software pixel conversion reads 2D canvas pixels frequently. Keep
  // those contexts CPU-backed; do not change the source renderer or its clock.
  const htmlCanvasGetContext=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type, options) {
    return htmlCanvasGetContext.call(this,type,type==="2d" ? {...options,willReadFrequently:true} : options);
  };
  const buttons = Array.from(document.querySelectorAll(".pad button"));
  const names = ["save1.dat", "save2.dat", "save3.dat", "save4.dat"];
  const dir = "/saves/.hex-a-hop";
  const max = 768 * 1024;
  const send = (type, extra={}) => parent.postMessage({ source:"pg-hex-frame", session, type, ...extra }, parentOrigin);
  const assetSizes = { script:176545, wasm:411417, archive:9393599 };
  let resolveAssets, attached, initialized=false, started=false, paused=false, muted=false;
  const speaker = new Set();
  if (globalThis.AudioNode) {
    // The SDL1 mixer connects its decoded buffer sources to the destination.
    // Gate this frame's output without modifying native music/effect switches,
    // and without letting autoplay or an SDL resume undo host mute.
    const nativeConnect=AudioNode.prototype.connect, gains=new WeakMap();
    AudioNode.prototype.connect=function(destination, ...rest) {
      if (destination !== this.context.destination) return nativeConnect.call(this,destination,...rest);
      let master=gains.get(this.context);
      if (!master) {
        master=this.context.createGain();
        master.gain.value=muted ? 0 : 1;
        nativeConnect.call(master,destination);
        gains.set(this.context,master);
        speaker.add(master);
      }
      nativeConnect.call(this,master,...rest);
      return destination;
    };
  }
  const assets = new Promise(resolve => { resolveAssets=resolve; });
  const physical = window.setTimeout.bind(window);
  let heldButton, buttonTimer;
  const clear = () => {
    clearTimeout(buttonTimer);
    if (heldButton) { attached?.key(heldButton, false); heldButton=undefined; }
  };
  function flags(data) {
    paused=data.paused===true; muted=data.muted===true;
    if (!started) return;
    if (paused) { clear(); attached.pause(); }
    else attached.resume();
    buttons.forEach(btn => { btn.disabled=paused; });
    for (const output of speaker) output.gain.value=muted ? 0 : 1;
    // Do not bypass browser autoplay. Start audio from the next real input.
  }
  function audioGate() {
    for (const ctx of attached?.contexts ?? []) {
      if (ctx.state === "closed") continue;
      if (!paused) void ctx.resume().catch(()=>{});
    }
  }
  addEventListener("message", event => {
    if (event.source !== parent || event.origin !== parentOrigin) return;
    const data=event.data;
    if (!data || data.source!=="pg-hex-host" || data.session!==session) return;
    if (!initialized && data.type==="assets") {
      for (const [key, size] of Object.entries(assetSizes)) {
        if (!(data[key] instanceof ArrayBuffer) || data[key].byteLength!==size) return;
      }
      initialized=true; flags(data);
      resolveAssets({script:new Uint8Array(data.script),wasm:new Uint8Array(data.wasm),archive:new Uint8Array(data.archive),saves:data.saves});
    } else if (data.type==="flags") flags(data);
    else if (data.type==="undo" && started && !paused) tap("KeyU");
  });
  function tap(code) {
    if (!started || paused) return;
    clear();
    heldButton=code;
    attached.key(code,true);
    buttonTimer=physical(clear,70);
  }
  buttons.forEach(btn => btn.addEventListener("click", () => { audioGate(); tap(btn.dataset.key); }));
  addEventListener("keydown", event=> { if (event.isTrusted) audioGate(); }, true);
  addEventListener("pointerdown", event=>{ if (event.isTrusted) audioGate(); }, true);
  // CLOSED native files only, not partially written data. Pad/keyboard and save
  // selection never rewrite the original progress record or unlocking rules.
  const mountDisk=(fs, data) => {
    fs.mkdirTree(dir);
    for (const [i,name] of names.entries()) {
      const bytes=data?.[i];
      if (bytes instanceof Uint8Array && bytes.length > 0 && bytes.length <= max) fs.writeFile(dir+"/"+name, bytes);
    }
    const index=path=>typeof path==="string" && path.startsWith(dir+"/") ? names.indexOf(path.slice(dir.length+1)) : -1;
    const close=fs.close, unlink=fs.unlink;
    const snapshot=(i) => {
      if (i < 0) return;
      try {
        const bytes=fs.readFile(dir+"/"+names[i]);
        if (bytes instanceof Uint8Array && bytes.length>0 && bytes.length<=max) {
          send("save",{slot:i,bytes});
          return;
        }
      } catch { /* A failed snapshot is not a native delete. */ }
      send("save-read-error",{slot:i});
    };
    fs.close=function(stream) {
      const i=(stream.flags&3) ? index(fs.getPath(stream.node)) : -1;
      const result=close.call(this,stream);
      snapshot(i);return result;
    };
    fs.unlink=function(path) {
      const i=index(fs.getPath(fs.lookupPath(path).node));
      const result=unlink.call(this,path);
      if (i>=0) send("save-delete",{slot:i});
      return result;
    };
    return { flush: async()=>true, dispose: ()=>{fs.close=close;fs.unlink=unlink;} };
  };
  window.playgardenHex={
    send, mountDisk,
    connect(value) { attached=value; },
    acquire() { send("hello");return assets; },
    ready() {
      started=true;
      flags({paused,muted});
      if (!paused) attached.focus();
      send("ready");
    }
  };
})();
