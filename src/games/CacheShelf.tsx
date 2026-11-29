// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {cacheShelfLevels} from "./cacheShelfLevels";
import {replayShelf,type CacheConfig,type CachePolicy} from "./cacheShelfLogic";
import "./cacheShelf.css";

const policyName={fifo:"FIFO",lru:"LRU"} as const;
const hitText=(hit:boolean)=>hit?"命中":"未命中";
const initial="选书架格数和换书规则，回放日志后再提交。";

export default function CacheShelf(props:GameProps) {
  return <Round key={props.level+":"+props.resetToken} {...props}/>;
}

function Round({level,paused,undoToken,hintToken,onStatus,onComplete}:GameProps) {
  const board=cacheShelfLevels[level]??cacheShelfLevels[0];
  const first={cap:board.capacities.length===1?board.capacities[0]:0,
    policy:board.policies.length===1?board.policies[0]:null};
  const [history,setHistory]=useState<{cap:number;policy:CachePolicy|null}[]>([]);
  const [cursor,setCursor]=useState(0);
  const [won,setWon]=useState(false);
  const [submitted,setSubmitted]=useState(false);
  const [notice,setNotice]=useState(initial);
  const {cap,policy}=history.at(-1)??first;
  const config:CacheConfig|null=cap&&policy?{cap,policy}:null;
  const rows=config?replayShelf(board.trace,config):[];
  const current=rows[cursor-1];
  const marker=board.marker;
  const observedMarker=marker&&marker.step<=cursor?rows[marker.step-1]:undefined;
  const all=!!config&&cursor===board.trace.length;
  const missesMatch=all&&current?.misses===board.misses;
  const markerMatch=!marker||observedMarker?.hit===marker.hit;
  const seen=useRef({undoToken,hintToken});
  const live=useRef({onStatus,onComplete});
  live.current={onStatus,onComplete};

  function report(message:string) {setNotice(message);live.current.onStatus(message);}
  useEffect(()=>{live.current.onStatus(initial);},[]);
  useEffect(()=>{
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!paused&&!won){
        if(cursor>0)move(cursor-1);
        else if(history.length){setHistory(history.slice(0,-1));setSubmitted(false);report("已撤销上次配置调整。");}
      }
    }
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!paused&&!won)report(marker?"只对上总数还不够；看标记的第 "+marker.step+" 次请求是否命中。":"回放时留意命中是否改变书的顺序，再核对未命中总数。");
    }
  });
  function change(nextCap:number,nextPolicy:CachePolicy|null) {
    if(paused||won||(nextCap===cap&&nextPolicy===policy))return;
    setHistory([...history,{cap:nextCap,policy:nextPolicy}]);
    setCursor(0);setSubmitted(false);report("配置已更新，回放从空架开始。");
  }
  function move(to:number) {
    if(paused||!config||to<0||to>rows.length)return;
    setCursor(to);
    if(!won)setSubmitted(false);
    if(!won)report(to===0?"回到空书架。":to===rows.length?"回放结束，可以提交配置。":"已回放第 "+to+" 次请求。");
  }
  function submit() {
    if(paused||won||!all)return;
    setSubmitted(true);
    if(missesMatch&&markerMatch){
      setWon(true);report("配置与全部日志线索吻合。");live.current.onComplete();
    } else report("配置未能还原日志。"+(!missesMatch?" 未命中总数不符。":"")+(!markerMatch?" 标记请求不符。":""));
  }
  return <div className="puzzle-layout cache-shelf" data-board={board.id} data-won={won}>
    <section className="cs-panel" aria-label="缓存书架操作区">
      <header className="cs-header"><div><small>借阅日志 / 档案 {String(level+1).padStart(2,"0")}</small><h3>{board.title}</h3></div>
        <span className="cs-spines" aria-hidden="true"><i/><i/><i/></span></header>
      <div className="cs-body">
        <section className="cs-block" aria-label="日志线索">
          <h4>01 / 日志线索</h4>
          <div className="cs-goals">
            <div data-goal="misses" data-match={submitted&&all?String(missesMatch):""}>
              <small>未命中总数</small><b>{board.misses} 次</b>{all&&<span>实际 {current?.misses} 次</span>}</div>
            {marker&&<div data-goal="marker" data-match={submitted&&observedMarker?String(markerMatch):""}>
              <small>第 {marker.step} 次请求</small><b>{hitText(marker.hit)}</b>{observedMarker&&<span>实际 {hitText(observedMarker.hit)}</span>}</div>}
          </div>
          <ol className="cs-strip" aria-label="按序排列的请求">{[...board.trace].map((book,i)=>{
            const n=i+1, step=n<=cursor?rows[i]:undefined;
            return <li key={i} data-mark={marker?.step===n} data-now={cursor===n} data-result={step?hitText(step.hit):""}
              aria-current={cursor===n?"step":undefined}
              aria-label={"第 "+n+" 次 "+book+(marker?.step===n?"，有标记":"")+(step?"，"+hitText(step.hit):"")}>
                <small>{n}{marker?.step===n&&"◆"}</small><b>{book}</b><span aria-hidden="true">{step?(step.hit?"中":"失"):"·"}</span>
              </li>;
            })}</ol>
        </section>
        <section className="cs-block" aria-label="选配置">
          <h4>02 / 选配置</h4>
          <div className="cs-config" role="group" aria-label="格数">{board.capacities.map(c=>
            <button type="button" key={c} disabled={paused||won} aria-pressed={c===cap} onClick={()=>change(c,policy)}>{c} 格</button>)}</div>
          <div className="cs-config" role="group" aria-label="换书规则">{board.policies.map(p=>
            <button type="button" key={p} disabled={paused||won} aria-pressed={p===policy} aria-label={policyName[p]} onClick={()=>change(cap,p)}>
              <b>{policyName[p]}</b><small>{p==="fifo"?"先放先走":"最久没用先走"}</small>
            </button>)}</div>
        </section>
        <section className="cs-block cs-replay" aria-label="逐步回放" data-step={cursor}>
          <h4>03 / 逐步回放 <small>{cursor} / {board.trace.length} 次</small></h4>
          <div className="cs-log" data-victim={current?.victim??""} data-hit={current?String(current.hit):""}>
            {current?<><b>{current.book} · {hitText(current.hit)}</b><span>{current.victim?"移出 "+current.victim+"，放入 "+current.book:
              current.hit?(policy==="lru"?"把 "+current.book+" 移到最近使用端":"书架顺序不变"):"空格放入 "+current.book}</span></>
              :<b>{config?"从空书架开始":"先选格数和换书规则"}</b>}
          </div>
          <div className="cs-shelflabel"><span>{policy==="lru"?"最久没用":"最早放入"}</span><span>{policy==="lru"?"最近使用":"最近放入"}</span></div>
          <div className="cs-shelf" data-shelf={current?.shelf.join("")??""} aria-label="回放后的书架">
            {Array.from({length:cap},(_,i)=>{
              const book=current?.shelf[i];
              return <div key={i} className="cs-slot" data-book={book??""} data-arrived={!!book&&current!==undefined&&book===current.book&&(!current.hit||policy==="lru")}><b>{book??"空"}</b></div>;
            })}
          </div>
          <div className="cs-nav"><button type="button" disabled={paused||cursor===0} onClick={()=>move(cursor-1)}>上一步</button>
            <button type="button" disabled={paused||!config||all} onClick={()=>move(cursor+1)}>下一步</button>
            <button type="button" disabled={paused||!config||all} onClick={()=>move(rows.length)}>到末尾</button></div>
          {!won&&<button type="button" className="cs-submit" disabled={paused||!all} onClick={submit}>提交配置</button>}
          <p role="status" className="cs-status">{paused?"已暂停。":notice}</p>
        </section>
      </div>
    </section>
    <aside className="game-notes"><span className="mini-label">缓存 / 替换策略</span><h3>书架满了，先请谁走？</h3>
      <ol><li>请求的书已经在架上就是命中；不在就取来。没空格时才移出一本。</li>
        <li>FIFO 先移出最早放进来的书，命中不动。LRU 先移出最久没用的书，命中会刷新使用顺序。</li>
        <li>任务是找回日志，不是让未命中越少越好。总数和标记都要对上。</li></ol>
      <p>键盘可用 Tab 与 Enter。第 2 关对应<a href="https://zyuanming.github.io/tech-articles/articles/2026-10-23-abrash-software-rendering/read.html" target="_blank" rel="noreferrer">这篇 Abrash 文章</a>里的 LRU 教学例子，不是 Quake 实际使用的分配器。</p>
    </aside>
  </div>;
}
