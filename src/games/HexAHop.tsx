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

type SaveBaseline = string | null | undefined;
type SaveIssue = "conflict" | "storage" | "read" | "unreadable";
const slotKey = (i:number) => `${KEY}.${i}`;

function readSlots(): { raw:SaveBaseline; bytes:Uint8Array | null }[] {
  return Array.from({length:4}, (_, i) => {
    try {
      const val = localStorage.getItem(slotKey(i));
      if (val === null) return {raw:null, bytes:null};
      if (val.length <= Math.ceil(MAX * 4/3) + 4) {
        const data = Uint8Array.from(atob(val), x => x.charCodeAt(0));
        if (data.length > 0 && data.length <= MAX) return {raw:val, bytes:data};
      }
    } catch { /* An unreadable slot is not an empty slot. */ }
    return {raw:undefined, bytes:null};
  });
}

const saveMessages: Record<SaveIssue,string> = {
  conflict: "已有更新的存档。此页不会覆盖；请停止原版，再打开后续玩。",
  storage: "这次进度尚未保存，原存档未改。",
  read: "刚才未能读取游戏内的存档内容，原存档未改。",
  unreadable: "无法读取已有存档。此页不会覆盖；请停止原版，再打开后重试。",
};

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
  const [saveIssues, setSaveIssues] = useState<Partial<Record<number, SaveIssue>>>({});
  const retrySaves = useRef<() => void>(() => {});
  const flags = useRef({paused, muted, onStatus, stop});
  flags.current = {paused, muted, onStatus, stop};
  const src = `./hex-a-hop/frame/index.html?session=${session}&disk=2`;
  function state() { return { paused:flags.current.paused || document.hidden, muted:!!flags.current.muted }; }
  function send(type:string, data: Record<string, unknown> = {}, transfers: Transferable[]=[]) {
    frame.current?.contentWindow?.postMessage({source:"pg-hex-host",session,type,...data},"*",transfers);
  }
  useLayoutEffect(() => {
    const controller = new AbortController();
    const target = frame.current?.contentWindow;
    let asked = false;
    let baseline: SaveBaseline[] | undefined;
    const pending: SaveBaseline[] = Array(4);
    const busy = new Set<number>();
    const blocked = new Set<number>();
    function report(i:number, issue?:SaveIssue) {
      if (!controller.signal.aborted) {
        setSaveIssues(old => old[i] === issue ? old : {...old, [i]:issue});
      }
    }
    async function flush(i:number) {
      if (!baseline || busy.has(i) || blocked.has(i) || pending[i] === undefined) return;
      busy.add(i);
      let failed = false;
      try {
        const write = () => {
          const value = pending[i];
          if (value === undefined) return;
          const key = slotKey(i);
          // Baseline is the exact bytes supplied on startup, advanced only
          // after a successful store write. Never merge native file snapshots.
          if (localStorage.getItem(key) !== baseline![i]) {
            blocked.add(i);
            pending[i] = undefined;
            report(i, "conflict");
            return;
          }
          if (value === null) localStorage.removeItem(key);
          else localStorage.setItem(key, value);
          baseline![i] = value;
          pending[i] = undefined;
          report(i);
        };
        if (navigator.locks) await navigator.locks.request(slotKey(i), write);
        else write(); // Best-effort stale detection without a cross-tab lock.
      } catch {
        failed = true;
        report(i,"storage");
      } finally {
        busy.delete(i);
      }
      if (!failed && pending[i] !== undefined) void flush(i);
    }
    retrySaves.current = () => {for (let i=0;i<4;i++) void flush(i);};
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
      const slots = readSlots();
      baseline = slots.map(({raw})=>raw);
      for (const [i,{raw}] of slots.entries()) {
        if (raw === undefined) { blocked.add(i); report(i,"unreadable"); }
      }
      send("assets",{...Object.fromEntries(items),saves:slots.map(({bytes})=>bytes),...state()},items.map(([,body])=>body));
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
      } else if (baseline && Number.isInteger(data.slot) && data.slot>=0 && data.slot<4) {
        const i = data.slot as number;
        if (blocked.has(i)) return;
        if (data.type === "save-read-error") {
          report(i, "read");
          return;
        }
        if (data.type === "save-delete") {
          pending[i] = null;
        } else if (data.type === "save" && data.bytes instanceof Uint8Array &&
                   data.bytes.length > 0 && data.bytes.length <= MAX) {
          const bytes: Uint8Array = data.bytes;
          let bits = "";
          for (let j=0; j<bytes.length; j+=8192) bits += String.fromCharCode(...bytes.subarray(j,j+8192));
          pending[i] = btoa(bits);
        } else return;
        void flush(i);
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
    {Object.entries(saveIssues).map(([slot, issue])=>issue &&
      <p key={slot} role="alert">存档 {Number(slot)+1}：{saveMessages[issue]}</p>)}
    {Object.values(saveIssues).includes("storage") &&
      <button type="button" onClick={()=>retrySaves.current()}>重试保存</button>}
    <iframe ref={frame} src={src} title="Hex-a-Hop 原版战役" sandbox="allow-scripts" allow="autoplay"
      referrerPolicy="no-referrer" tabIndex={paused ? -1 : 0} aria-hidden={paused}
      style={{pointerEvents:paused?"none":undefined}} />
  </div>;
}
