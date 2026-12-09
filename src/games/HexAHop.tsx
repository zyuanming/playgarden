// SPDX-License-Identifier: GPL-3.0-only
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameProps } from "../lib/types";
import "./hexAHop.css";

const MAX = 768 * 1024;
const KEY = "playgarden.hex-a-hop.v1";
const ASSETS = [
  ["script", "hex-a-hop.js", 176545, "9e09e90367acc342b5f9bc654e9d564d305e3dbdf0416243bd32fc517b8e915b"],
  ["wasm", "hex-a-hop.wasm", 411417, "19f501bcaaf9eb930369c13c6313f361ef4f3930444482d75e07ee868dd2b477"],
  ["archive", "game.zip", 9393599, "7ddf176959b076b50b0766a1694bad0645fff345bf18e5654195d76edd9ed33e"],
] as const;

function readSlots() {
  return Array.from({length:4}, (_, i) => {
    try {
      const val = localStorage.getItem(`${KEY}.${i}`);
      if (val && val.length <= Math.ceil(MAX * 4/3) + 4) {
        const data = Uint8Array.from(atob(val), x => x.charCodeAt(0));
        if (data.length <= MAX) return data;
      }
    } catch { /* Keep the native empty slot when persistence is unavailable. */ }
    return null;
  });
}

export default function HexAHop(props: GameProps) {
  const [running, setRunning] = useState(false);
  const play = useRef<HTMLButtonElement>(null);
  return <section className="hexahop-game">
    {running ? <Campaign {...props} stop={() => { setRunning(false); requestAnimationFrame(() => play.current?.focus()); }} /> :
      <button className="primary" ref={play} disabled={props.paused} onClick={() => setRunning(true)}>打开原版地图</button>}
    <p>在离开时踩碎绿色格子，最后一步要落在安全地面。原版地图按进度开放 100 道谜题，有四个独立存档。</p>
    <p>Q W E／A S D 六向移动，U 撤销，Enter 确认，Esc 打开原版菜单。也可用画面下方按钮。</p>
    <p><a href="./hex-a-hop/NOTICE.txt" target="_blank" rel="noreferrer">署名与许可</a> · <a href="./hex-a-hop/source/" target="_blank" rel="noreferrer">原版和网页移植源码</a></p>
  </section>;
}

function Campaign({paused, muted, undoToken, hintToken, onStatus, stop}: GameProps & {stop:()=>void}) {
  const [session] = useState(() => crypto.randomUUID());
  const frame = useRef<HTMLIFrameElement>(null);
  const stopButton = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState("");
  const flags = useRef({paused, muted, onStatus, stop});
  flags.current = {paused, muted, onStatus, stop};
  const src = `./hex-a-hop/frame/index.html?session=${session}`;
  function state() { return { paused:flags.current.paused || document.hidden, muted:!!flags.current.muted }; }
  function send(type:string, data: Record<string, unknown> = {}, transfers: Transferable[]=[]) {
    frame.current?.contentWindow?.postMessage({source:"pg-hex-host",session,type,...data},"*",transfers);
  }
  useLayoutEffect(() => {
    const controller = new AbortController();
    const target = frame.current?.contentWindow;
    let asked = false;
    const timeout = window.setTimeout(() => {
      setProblem("原版游戏没有及时打开，请停止后再试。");
      controller.abort();
    }, 35_000);
    async function load() {
      const items=await Promise.all(ASSETS.map(async ([name, path, bytes, hash]) => {
        const response=await fetch(`./hex-a-hop/leaf/${path}`, {signal:controller.signal});
        if (!response.ok) throw new Error(path);
        const body=await response.arrayBuffer();
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",body)), n=>n.toString(16).padStart(2,"0")).join("");
        if (body.byteLength!==bytes || digest!==hash) throw new Error(path);
        return [name,body] as const;
      }));
      if (controller.signal.aborted) return;
      send("assets",{...Object.fromEntries(items),saves:readSlots(),...state()},items.map(([,body])=>body));
    }
    function receive(event:MessageEvent) {
      const data=event.data;
      if (event.source!==target || event.origin!=="null" || !data || data.source!=="pg-hex-frame" || data.session!==session) return;
      if (data.type==="hello" && !asked) {
        asked=true;
        void load().catch(() => { if (!controller.signal.aborted) setProblem("游戏文件未能下载或校验失败，请停止后重试。"); });
      } else if (data.type==="ready" && asked) {
        window.clearTimeout(timeout); setReady(true); send("flags",state());
        flags.current.onStatus("从原版标题进入游戏；第一关是 Triangular。");
      } else if (data.type==="error") {
        window.clearTimeout(timeout);setProblem("原版播放器未能启动，请停止后重试。");
      } else if (data.type==="ended") {
        flags.current.stop();
      } else if (data.type==="focus-exit") {
        stopButton.current?.focus({preventScroll:true});
      } else if (data.type==="save" && asked && Number.isInteger(data.slot) && data.slot>=0 && data.slot<4) {
        const bytes=data.bytes;
        try {
          const key=`${KEY}.${data.slot}`;
          if (bytes === null) localStorage.removeItem(key);
          else if (bytes instanceof Uint8Array && bytes.length > 0 && bytes.length<=MAX) {
            let bits = "";
            for (let i=0; i<bytes.length; i+=8192) bits += String.fromCharCode(...bytes.subarray(i,i+8192));
            localStorage.setItem(key,btoa(bits));
          }
        } catch { flags.current.onStatus("浏览器无法保存进度；这次仍可继续游戏。"); }
      }
    }
    const visibility = () => send("flags",state());
    window.addEventListener("message",receive);
    document.addEventListener("visibilitychange",visibility);
    return () => {
      window.removeEventListener("message",receive);
      document.removeEventListener("visibilitychange",visibility);
      clearTimeout(timeout);
      controller.abort();
    };
    // Constant protocol and isolated browsing context for this mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);
  useEffect(() => { if (ready) send("flags",state()); }, [ready, paused, muted, session]);
  const actions=useRef({undoToken,hintToken});
  useEffect(() => {
    if (actions.current.undoToken!==undoToken) { actions.current.undoToken=undoToken;send("undo"); }
    if (actions.current.hintToken!==hintToken) {
      actions.current.hintToken=hintToken;onStatus("先找最后一步能站稳的格子，再往回想绿色格子的顺序。");
    }
  }, [undoToken,hintToken,onStatus]);
  return <div data-hex-ready={ready} className="hexahop-player">
    <div className="hexahop-bar"><button ref={stopButton} onClick={stop}>停止原版</button>
      {!ready && !problem && <span role="status">正在准备原版…</span>}
    </div>
    {problem && <p role="alert">{problem}</p>}
    <iframe ref={frame} src={src} title="Hex-a-Hop 原版战役" sandbox="allow-scripts" allow="autoplay"
      referrerPolicy="no-referrer" tabIndex={paused ? -1 : 0} aria-hidden={paused}
      style={{pointerEvents:paused?"none":undefined}} />
  </div>;
}
