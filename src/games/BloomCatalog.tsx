// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {bloomCatalogLevels,type BloomLevel,type BloomShift} from "./bloomCatalogLevels";
import "./bloomCatalog.css";

const book=(i:number)=>String.fromCharCode(65+i);
const ruleList=(mask:number,n:number)=>Array.from({length:n},(_,i)=>i).filter(i=>mask&(1<<i));
const sameCells=(board:BloomLevel,row:number,cols:number[])=>[...new Set(cols.map(i=>board.rows[row][i]))].sort((a,b)=>a-b);
function pass(board:BloomLevel,shift:BloomShift,cols:number[]){
  const lit=new Set(shift.stored.flatMap(row=>sameCells(board,row,cols)));
  const query=(i:number)=>{
    const cells=sameCells(board,i,cols),dark=cells.filter(c=>!lit.has(c));
    return {cells,dark,look:cols.length>0&&dark.length===0};
  };
  const lookups=shift.absent.filter(([i])=>query(i).look);
  const cost=lookups.reduce((sum,[,v])=>sum+v,0);
  return {lit,query,cost,budget:cost<=shift.budget,priority:!lookups.some(([i])=>shift.priority===i)};
}
const shiftName=(i:number)=>i?"晚班":"早班";
const STORE="playgarden.bloom-catalog.v1";
function restore(key:string,valid:(n:number)=>boolean){
  try{const v:unknown=JSON.parse(localStorage.getItem(key)??"null");if(Array.isArray(v)&&v.length<=128&&v.every(x=>typeof x==="number"&&Number.isInteger(x)&&valid(x)))return v as number[];}catch{/* Optional storage. */}
  return [];
}
export default function BloomCatalog(props:GameProps){return <Round key={props.level+":"+props.resetToken} {...props}/>;}
function Round({level,freshStart,paused,undoToken,hintToken,onStatus,onComplete}:GameProps){
  const board=bloomCatalogLevels[level%bloomCatalogLevels.length];
  const probe=board.kind==="probe", n=board.rows[0].length, all=(1<<n)-1;
  const key=STORE+".round."+level;
  const [history,setHistory]=useState(()=>freshStart?[]:restore(key,i=>probe?board.shifts[0].absent.some(([row])=>row===i):i>=0&&i<=all&&ruleList(i,n).length<=board.k));
  const [shift,setShift]=useState(0),[witness,setWitness]=useState<number>(),[hint,setHint]=useState(-1);
  const [won,setWon]=useState(false),[checked,setChecked]=useState(false);
  const intro=probe?"先看 C、D 要查的格子，再选出能跳过原册的那本。":"选 "+board.k+" 条规则，同一组规则既点灯，也查书。";
  const [notice,setNotice]=useState(intro);
  const current=history.at(-1),mask=probe?all:current??0,cols=ruleList(mask,n);
  const now=board.shifts[shift],results=board.shifts.map(s=>pass(board,s,cols)),view=results[shift];
  const picked=probe?current:witness;
  const trace=picked===undefined?undefined:view.query(picked);
  const ready=probe?picked!==undefined:cols.length===board.k;
  const unit=level<4?"次":"分钟";
  const seen=useRef({hintToken,undoToken});
  const live=useRef({onStatus,onComplete});live.current={onStatus,onComplete};
  function report(s:string){setNotice(s);live.current.onStatus(s);}
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(history));}catch{/* Optional storage. */}},[key,history]);
  useEffect(()=>{live.current.onStatus(intro);},[intro]);
  useEffect(()=>{
    if(undoToken!==seen.current.undoToken){
      seen.current.undoToken=undoToken;
      if(!paused&&!won&&history.length){setHistory(history.slice(0,-1));setChecked(false);setHint(-1);report("撤销上一步。");}
    }
    if(hintToken!==seen.current.hintToken){
      seen.current.hintToken=hintToken;
      if(paused||won)return;
      if(probe){report("在 C 和 D 的编号里，找一格还没有被 A 或 B 点亮。");return;}
      const candidates=Array.from({length:all+1},(_,i)=>i).filter(i=>{
        const c=ruleList(i,n);return c.length===board.k&&board.shifts.every(s=>{const x=pass(board,s,c);return x.budget&&x.priority;});
      }).sort((a,b)=>ruleList(a^mask,n).length-ruleList(b^mask,n).length);
      const diff=(candidates[0]??mask)^mask, changed=ruleList(diff,n);
      const i=changed.find(c=>mask&(1<<c))??changed[0];
      if(i===undefined)report("当前规则满足要求，可以提交。");
      else{setHint(i);report(((mask&(1<<i))?"先取消":"试试选择")+"规则 "+(i+1)+"。");}
    }
  });
  function save(value:number){
    if(value===current)return;
    setHistory([...history.slice(-127),value]);setChecked(false);setHint(-1);
  }
  function toggle(i:number){
    if(paused||won||probe)return;
    if(cols.length===board.k&&!(mask&(1<<i))){setNotice("已选满 "+board.k+" 条，先取消一条。");return;}
    save(mask^(1<<i));setNotice("已重新用所选规则登记和查询。");
  }
  function submit(){
    if(!ready||paused||won)return;
    const fails=results.flatMap((r,i)=>[...(!r.budget?[shiftName(i)+"超预算"]:[]),...(!r.priority?[shiftName(i)+"急单仍需复核"]:[])]);
    setChecked(true);
    if(probe?picked===board.answer:!fails.length){
      setWon(true);
      report(probe?"D 有暗格，可以确定未登记。C 虽然全亮，翻原册才知道也没登记。":"方案通过：预算和急单都达标。");
      live.current.onComplete();
    }else report(probe?"C 的查询格全亮，只能说可能有，仍要查原册。":"还没达标："+fails.join("、")+"。");
  }
  return <div className="puzzle-layout bloom-catalog" data-level={level+1} data-won={won} onKeyDown={e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||probe)return;
    const i=Number(e.key)-1;
    if(/^[1-7]$/.test(e.key)&&i>=0&&i<n){e.preventDefault();toggle(i);}
  }}>
    <section className="bc-panel" aria-label="目录快筛工作台">
      <header className="bc-head"><div><small>街角图书馆 / 工单 {String(level+1).padStart(2,"0")}</small><h3>{board.name}</h3></div><span aria-hidden="true">✦</span></header>
      <div className="bc-body">
        <section className="bc-card bc-instruction" aria-label="本关任务">
          <h4>01 / {probe?"哪一本可以确定未登记？":"先选规则"}</h4>
          <p>{probe?"A、B 已经登记，按三条规则点亮灯牌。C、D 来问书：查到一盏暗灯，就能跳过原册。全亮只代表可能有。":intro}</p>
          {!probe&&<div className="bc-rules">{Array.from({length:n},(_,i)=><button type="button" key={i} aria-label={"规则 "+(i+1)} aria-pressed={cols.includes(i)} data-hint={hint===i} disabled={paused||won} onClick={()=>toggle(i)}>{i+1}</button>)}</div>}
          {!probe&&<p className="bc-caption">已选 {cols.length} / {board.k}。只统计未登记书名被送去复核的成本。</p>}
          {!probe&&<div className="bc-goals">{results.map((r,i)=><div key={i} data-shift={i} data-cost={r.cost} data-budget={r.budget} data-priority={r.priority}>
            <b>{shiftName(i)}：{ready?r.cost+" / ":"上限 "}{board.shifts[i].budget} {unit}</b>
            {board.shifts[i].priority!==undefined&&<small>急单 {book(board.shifts[i].priority!)} 必须直接排除{checked?(r.priority?" · 达标":" · 未达标"):""}</small>}
          </div>)}</div>}
        </section>
        <section className="bc-card" aria-label="灯牌与查询">
          <h4>02 / 看灯牌 <small>已登记 {now.stored.map(book).join(" · ")}</small></h4>
          {probe&&<p className="bc-caption bc-stamp">{now.stored.map(i=>book(i)+" 点亮 "+board.rows[i].join("、")).join("；")}</p>}
          {board.shifts.length>1&&<div className="bc-tabs" aria-label="预览班次">{board.shifts.map((_,i)=><button type="button" key={i} disabled={paused} aria-pressed={shift===i} onClick={()=>{setShift(i);setWitness(undefined);}}>{shiftName(i)}</button>)}</div>}
          <div className="bc-lamps" aria-label="登记灯牌">{Array.from({length:board.bits},(_,i)=>{
            const lit=view.lit.has(i+1),traced=trace?.cells.includes(i+1)??false;
            return <div key={i} data-cell={i+1} data-lit={lit} data-traced={traced} aria-label={(i+1)+" 号格，"+(lit?"亮":"暗")+(traced?"，本次查询":"")}><b>{i+1}</b><small aria-hidden="true">{lit?"●":"○"}</small></div>;
          })}</div>
          <p className="bc-caption">● 亮 · ○ 暗 · 描边表示本次查询的位置</p>
          <div className="bc-query" aria-label="查询书名">{(probe?now.absent.map(([i])=>i):board.rows.map((_,i)=>i)).map(i=>{
            const q=view.query(i),known=now.stored.includes(i),cost=now.absent.find(([j])=>j===i)?.[1];
            return <button key={i} type="button" data-row={book(i)} data-look={q.look} aria-label={"查询 "+book(i)} aria-pressed={picked===i} disabled={paused||(probe&&won)} onClick={()=>{if(probe){save(i);setNotice("已查看 "+book(i)+"，确认后提交。");}else setWitness(i);}}>
              <strong>{book(i)}{now.priority===i?" · 急":""}</strong>
              <span>{q.cells.length?q.cells.join(" · "):"尚未选规则"}</span>
              <small>{!cols.length?"等待试算":q.look?"全亮，查原册":"有暗格，跳过"}{!probe&&known?" · 已登记":!probe&&cost!==undefined?" · 若复核 "+cost+" "+unit:""}</small>
            </button>;
          })}</div>
          {trace&&<p className="bc-trace" data-dark={trace.dark.join(",")}>{book(picked!)}：{!cols.length?"先选规则。":trace.dark.length?trace.dark.join("、")+" 号格是暗的，确定未登记。":"这些格全亮，只能说可能有；翻原册才知道"+(now.stored.includes(picked!)?"已登记。":"没登记。")}</p>}
          <button type="button" className="bc-submit" disabled={paused||won||!ready} onClick={submit}>{probe?"提交查询":"提交规则"}</button>
          <p role="status" className="bc-caption bc-status">{paused?"已暂停。":notice}</p>
        </section>
      </div>
    </section>
    <aside className="game-notes"><span className="mini-label">布隆过滤器 / 目录复核</span><h3>亮灯能证明书在吗？</h3><ol><li>每条规则把书名指到一个格号。登记会点灯，查询只看灯。</li><li>任何一个目标格是暗的，就能排除；全亮不能确认，仍需核对原册。</li><li>换一套规则，重新登记每个班次的灯牌。不能只换查询规则。</li></ol><p>键盘可用 Tab、Enter，工作台内也可按 1–7 切换规则。<a href="https://zyuanming.github.io/tech-articles/articles/2026-10-11-bloom-filter-maybe/read.html" target="_blank" rel="noreferrer">读原理和第 1 关的例子</a>。</p></aside>
  </div>;
}
