// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {ringDispatchLevels} from "./ringDispatchLevels";
import {clockwise,dispatch,type Proposal} from "./ringDispatchLogic";
import "./ringDispatch.css";

const start="选一份提案，预览换站清单，再提交。";
const label=(p:Proposal)=>"add" in p?"加 D · "+p.add.join(" / "):"撤下 "+p.remove;
function point(at:number,r:number){
  const angle=at*2*Math.PI/100;
  return {x:120+r*Math.sin(angle),y:120-r*Math.cos(angle)};
}
function arc(a:number,b:number,r:number){
  const from=point(a,r),to=point(b,r);
  return "M "+from.x+" "+from.y+" A "+r+" "+r+" 0 "+(clockwise(a,b)>50?1:0)+" 1 "+to.x+" "+to.y;
}
function Diagram({result,picked}:{result:ReturnType<typeof dispatch>;picked:number}){
  const row=result.rows.find(r=>r.key===picked)!;
  const distance=clockwise(picked,row.next.at);
  return <svg className="rd-ring" viewBox="0 0 240 240" role="img" aria-label={"顺时针分单图，"+picked+" 号到 "+row.next.owner+" 站的 "+row.next.at+" 位置"}>
    <circle cx="120" cy="120" r="81" fill="none" stroke="#65798b" strokeWidth="1.6"/>
    {Array.from({length:20},(_,i)=>{const a=point(i*5,85),b=point(i*5,89);return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#81919a"/>;})}
    {[0,25,50,75].map(at=>{const p=point(at,103);return <text className="rd-axis" key={at} x={p.x} y={p.y}>{at}</text>;})}
    {distance>0&&<path className="rd-route" d={arc(picked,row.next.at,71)} data-wrap={picked>row.next.at}/>}
    {result.rows.map(r=>{const p=point(r.key,71);return <circle key={r.key} className="rd-dot" data-selected={r.key===picked}
      data-moved={r.moved} cx={p.x} cy={p.y} r={r.key===picked?4.7:2.8}/>;})}
    {result.markers.map(m=>{const p=point(m.at,81);return <g key={m.at} transform={"translate("+p.x+" "+p.y+")"} className="rd-station" data-owner={m.owner} data-at={m.at}
      data-dest={m.at===row.next.at}><circle r="10"/><text>{m.owner}</text></g>;})}
    <text className="rd-number" x="120" y="114">{picked} → {row.next.owner}</text>
    <text className="rd-clock" x="120" y="138">↻ 顺时针</text>
  </svg>;
}
export default function RingDispatch(props:GameProps){return <Round key={props.level+":"+props.resetToken} {...props}/>;}
function Round({level,paused,undoToken,hintToken,onStatus,onComplete}:GameProps){
  const board=ringDispatchLevels[level]??ringDispatchLevels[0];
  const [history,setHistory]=useState<number[]>([]);
  const choice=history.at(-1);
  const [picked,setPicked]=useState(board.goal.witness?.key??board.keys[0]);
  const [won,setWon]=useState(false), [submitted,setSubmitted]=useState(false);
  const [notice,setNotice]=useState(start);
  const result=dispatch(board,choice===undefined?undefined:board.choices[choice]);
  const row=result.rows.find(r=>r.key===picked)!;
  const goals=[{id:"moves",label:"换站箱数",target:board.goal.moved+" 箱",actual:result.moved+" 箱",match:result.moved===board.goal.moved},
    ...(board.goal.witness?[{id:"witness",label:board.goal.witness.key+" 号去向",target:board.goal.witness.owner+" 站",
      actual:result.witness+" 站",match:result.witness===board.goal.witness.owner}]:[]),
    ...(board.goal.maxLoad!==undefined?[{id:"load",label:"单站最多",target:"≤ "+board.goal.maxLoad+" 箱",
      actual:result.max+" 箱",match:result.max<=board.goal.maxLoad}]:[])];
  const live=useRef({onStatus,onComplete});live.current={onStatus,onComplete};
  const seen=useRef({undoToken,hintToken});
  function report(s:string){setNotice(s);live.current.onStatus(s);}
  useEffect(()=>{live.current.onStatus(start);},[]);
  useEffect(()=>{
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!paused&&!won&&history.length){setHistory(history.slice(0,-1));setSubmitted(false);report("已撤销上一个提案。");}
    }
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!paused&&!won)report(board.goal.maxLoad!==undefined?"同一站的标记要合并计数，再看是否超载。":"包裹落在标记上时，就交给这个站；否则顺时针找下一个。");
    }
  });
  function select(i:number){
    if(paused||won||i===choice)return;
    setHistory([...history,i]);setSubmitted(false);report("已预览："+label(board.choices[i])+"。");
  }
  function submit(){
    if(paused||won||choice===undefined)return;
    setSubmitted(true);
    if(goals.every(g=>g.match)){setWon(true);report("分单正确，全部目标达成。");live.current.onComplete();}
    else report("还没达标："+goals.filter(g=>!g.match).map(g=>g.label).join("、")+"。");
  }
  return <div className="puzzle-layout ring-dispatch" data-board={board.id} data-won={won}>
    <section className="rd-panel" aria-label="环形分单操作区">
      <header className="rd-head"><div><small>环形邮局 / 线路 {String(level+1).padStart(2,"0")}</small><h3>{board.title}</h3></div><span aria-hidden="true">↻</span></header>
      <div className="rd-body">
        <section className="rd-card" aria-label="分单目标"><h4>01 / 分单目标</h4>
          <div className="rd-goals">{goals.map(g=><div key={g.id} data-goal={g.id} data-match={submitted?String(g.match):""}>
            <small>{g.label}</small><b>{g.target}</b>{choice!==undefined&&<span>试算 {g.actual}</span>}
          </div>)}</div>
        </section>
        <section className="rd-card" aria-label="调整方案"><h4>02 / 调整方案</h4>
          <div className="rd-choices">{board.choices.map((p,i)=><button key={i} type="button" disabled={paused||won}
            aria-pressed={choice===i} onClick={()=>select(i)}>{label(p)}</button>)}</div>
        </section>
        <section className="rd-card rd-map" aria-label="线路和负载"><h4>03 / {choice===undefined?"原线路":"试算线路"}</h4>
          <Diagram result={result} picked={picked}/>
          <p className="rd-address" data-equal={row.key===row.next.at}>{row.key} 号 {row.key===row.next.at?"正好落在标记":"顺时针找到标记"} {row.next.at}，交给 {row.next.owner} 站。</p>
          <div className="rd-loads" aria-label="按站汇总">{(Object.entries(result.physical).sort(([a],[b])=>a.localeCompare(b))).map(([owner,count])=>
            <div key={owner} data-owner={owner} data-count={count} data-over={board.goal.maxLoad!==undefined&&count>board.goal.maxLoad}>
              <b>{owner} 站</b><strong>{count} 箱</strong><small>{result.markers.filter(m=>m.owner===owner).map(m=>m.at+"："+result.markerLoad[m.at]).join(" · ")}</small>
            </div>)}</div>
          <p className="rd-note">同一站有几个标记，都合并计数。</p>
        </section>
        <section className="rd-card" aria-label="包裹前后去向"><h4>04 / 包裹去向 <small>点箱号，查看路线</small></h4>
          <div className="rd-parcels">{result.rows.map(r=><button key={r.key} type="button" aria-label={r.key+" 号包裹，"+r.old.owner+" 站到 "+r.next.owner+" 站，标记 "+r.next.at}
              aria-pressed={picked===r.key} disabled={paused} onClick={()=>setPicked(r.key)}
              data-moved={r.moved} data-row={r.key+":"+r.old.owner+">"+r.next.owner+"@"+r.next.at}>
              <b>{r.key} 号{board.goal.witness?.key===r.key?" ◆":""}</b><small>{r.old.owner} → {r.next.owner}</small>
            </button>)}</div>
          <button className="rd-submit" type="button" onClick={submit} disabled={paused||won||choice===undefined}>提交分单</button>
          <p className="rd-status" role="status">{paused?"已暂停。":notice}</p>
        </section>
      </div>
    </section>
    <aside className="game-notes"><span className="mini-label">一致性哈希 / 顺时针归属</span><h3>一站变动，哪些包裹要改派？</h3>
      <ol><li>在 0 到 99 的环上顺时针找第一个站点标记。包裹就在标记上，直接交给该站。</li>
        <li>方案可新增 D 站或撤下一站。撤站会带走它的所有标记。</li><li>只有实体站变了才算换站。同一站的各标记共享负载上限。</li></ol>
      <p>键盘可用 Tab 和 Enter。第 1 关对应<a href="https://zyuanming.github.io/tech-articles/articles/2026-10-11-consistent-hashing-ring/read.html" target="_blank" rel="noreferrer">一致性哈希文章</a>的例子。</p>
    </aside>
  </div>;
}
