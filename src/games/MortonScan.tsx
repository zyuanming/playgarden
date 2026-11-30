// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {mortonScanLevels,type ScanLevel} from "./mortonScanLevels";
import "./mortonScan.css";

type Segment=[number,number];
const label=([a,b]:Segment)=>a===b?String(a):a+"–"+b;
const coords=Array.from({length:64},(_,i)=>[i%8,i>>3] as const);
const keyAt=(x:number,y:number,order:ScanLevel["order"])=>{
  if(order==="row")return 8*y+x;
  return (x&1)|((y&1)<<1)|((x&2)<<1)|((y&2)<<2)|((x&4)<<2)|((y&4)<<3);
};
function exactRuns(xs:number[]){
  const runs:Segment[]=[];
  for(const x of xs){const last=runs.at(-1);if(last&&last[1]===x-1)last[1]=x;else runs.push([x,x]);}
  return runs;
}
function prepare(board:ScanLevel){
  const [l,t,w,h]=board.rect;
  const cells=coords.map(([x,y])=>({key:keyAt(x,y,board.order),target:x>=l&&x<l+w&&y>=t&&y<t+h}));
  const runs=exactRuns(cells.filter(c=>c.target).map(c=>c.key).sort((a,b)=>a-b));
  const gaps=runs.slice(1).map<Segment>(([a],i)=>[runs[i][1]+1,a-1]);
  return {cells,runs,gaps};
}
function preview(board:ScanLevel,runs:Segment[],gaps:Segment[],mask:number){
  const ranges:Segment[]=[],extra=new Set<number>();
  for(const [i,[a,b]] of runs.entries()){
    if(i&&(mask&(1<<(i-1)))){
      const [from,to]=gaps[i-1];
      for(let k=from;k<=to;k++)extra.add(k);
      ranges.at(-1)![1]=b;
    }else ranges.push([a,b]);
  }
  const blocked=(board.blocked??[]).filter(k=>extra.has(k));
  const counts=[ranges.length,extra.size,blocked.length,Math.max(...ranges.map(([a,b])=>b-a+1))];
  const caps=[board.maxReads,board.maxExtra,0,board.maxSpan??64];
  return {ranges,extra,blocked,counts,passes:counts.map((v,i)=>v<=caps[i])};
}
const names=["读取次数","额外记录","读到保护格","最长单次"];
const units=["次","条","格","条"];
const start="点一个间隔合并读取，再检查预算。";
function loadHistory(key:string,cap:number){
  try{
    const value:unknown=JSON.parse(localStorage.getItem(key)??"null");
    if(Array.isArray(value)&&value.length<=256&&value.every((v:unknown)=>typeof v==="number"&&Number.isInteger(v)&&v>=0&&v<cap))return value as number[];
  }catch{/* Storage may be disabled. */}
  return [];
}
export default function MortonScan(props:GameProps){return <Round key={props.level+":"+props.resetToken} {...props}/>;}
function Round({level,freshStart,paused,undoToken,hintToken,onComplete,onStatus}:GameProps){
  const board=mortonScanLevels[level%mortonScanLevels.length];
  const {cells,runs,gaps}=prepare(board);
  const key="playgarden.morton-scan.v1.round."+level;
  const [history,setHistory]=useState(()=>freshStart?[]:loadHistory(key,1<<gaps.length));
  const [won,setWon]=useState(false),[submitted,setSubmitted]=useState(false);
  const [hint,setHint]=useState(-1),[notice,setNotice]=useState(history.length?"已恢复上次的读取方案。":gaps.length?start:"不用合并，核对读数后直接提交。");
  const mask=history.at(-1)??0,result=preview(board,runs,gaps,mask),witness=level===8;
  const seen=useRef({undoToken,hintToken});
  function report(message:string){setNotice(message);onStatus(message);}
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(history));}catch{/* Play remains available. */}},[key,history]);
  useEffect(()=>{
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!paused&&!won&&history.length){setHistory(history.slice(0,-1));setSubmitted(false);setHint(-1);report("已撤销上一步。");}
    }
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(paused||won)return;
      if(result.passes.every(Boolean)){report("四项都达标，可以提交。");return;}
      let best=0,distance=Infinity;
      for(let candidate=0;candidate<1<<gaps.length;candidate++){
        if(!preview(board,runs,gaps,candidate).passes.every(Boolean))continue;
        const cost=gaps.filter((_,i)=>(candidate^mask)&(1<<i)).length;
        if(cost<distance){distance=cost;best=candidate;}
      }
      const i=gaps.findIndex((_,j)=>(best^mask)&(1<<j));
      const notMet=names.filter((_,j)=>!result.passes[j]).join("、");
      if(i>=0){setHint(i);report("先"+((mask&(1<<i))?"拆开":"合上")+"间隔 "+(i+1)+"，再检查"+notMet+"。");}
    }
  });
  function toggle(i:number){
    setHistory([...history.slice(-255),mask^(1<<i)]);setSubmitted(false);setHint(-1);
    setNotice((mask&(1<<i)?"已拆开":"已合上")+"间隔 "+(i+1)+"。");
  }
  function submit(){
    setSubmitted(true);
    if(result.passes.every(Boolean)){setWon(true);report("读盘成功，四项限制全部达标。");onComplete();}
    else report("还没达标："+names.filter((_,i)=>!result.passes[i]).join("、")+"。");
  }
  return <div className="puzzle-layout morton-scan" data-board={level+1} data-won={won}>
    <section className="ms-panel" aria-label="Z 序读取工作台">
      <header className="ms-head"><div><small>空间索引实验室 / 工单 {String(level+1).padStart(2,"0")}</small><h3>{board.title}</h3></div><span aria-hidden="true">Z</span></header>
      <div className="ms-body">
        <div className="ms-visual">
          <section className="ms-card" aria-label="网格地图">
            <h4>01 / 网格地图 <small>{board.order==="row"?"逐行编号":"Z 序编号"}</small></h4>
            <div className="ms-grid" role="img" aria-label="八列八行：编号按地图空间位置排列。金框为查询区域，额外记录和保护格带有标记。">
              {cells.map(({key:k,target})=>{
                const locked=board.blocked?.includes(k),extra=result.extra.has(k);
                return <div key={k} data-key={k} data-target={target} data-extra={extra} data-protected={Boolean(locked)} data-witness={witness&&(k===31||k===32)}><span>{k}</span>{(locked||extra)&&<small>{locked?(extra?"!":"▣"):"+"}</small>}</div>;
              })}
            </div>
            <p className="ms-legend"><b>描边＝查询</b> · + 额外 · ▣ 保护 · ! 误读保护</p>
          </section>
          <section className="ms-card ms-disk" aria-label="读取预算">
            <h4>02 / 磁盘预览 <small>按编号排列</small></h4>
            <p className="ms-run"><b>只读目标</b><span>{runs.map(label).join(" · ")}</span></p>
            <p className="ms-run"><b>当前方案</b><output className="ms-result">{result.ranges.map(label).join(" · ")}</output></p>
            {witness&&<p className="ms-note"><b>31 → 32</b> 在磁盘上相邻，都属于 30–33；在地图上却从右端跳到左端。</p>}
            <div className="ms-stats">
              {names.map((name,i)=><div key={name} data-stat={i} data-match={result.passes[i]}><small>{name}</small><b>{result.counts[i]} {units[i]}</b><span>{i===2?"必须为 0":i===3&&board.maxSpan===undefined?"无额外上限":"上限 "+[board.maxReads,board.maxExtra,0,board.maxSpan][i]}{submitted?(result.passes[i]?" · 达标":" · 超限"):""}</span></div>)}
            </div>
          </section>
        </div>
        <section className="ms-card" aria-label="间隔开关">
          <h4>03 / 合并读取 <small>{gaps.length} 个间隔</small></h4>
          <p className="ms-note">{gaps.length?"一次合并少读一段，但会读入这个间隔里的记录。":"目标已经是一整段，不需要合并。"}</p>
          <div className="ms-gap-list">{gaps.map((gap,i)=>{
            const protectedKeys=board.blocked?.filter(k=>k>=gap[0]&&k<=gap[1])??[];
            return <button key={i} type="button" disabled={paused||won} data-hint={hint===i} aria-label={"间隔 "+(i+1)+"，"+label(gap)} aria-pressed={Boolean(mask&(1<<i))} onClick={()=>toggle(i)}><b>{i+1} / {label(gap)}</b><small>+{gap[1]-gap[0]+1} 条{protectedKeys.length?" · ▣ "+protectedKeys.join("、"):""}</small></button>;
          })}</div>
          <button type="button" className="ms-submit" disabled={paused||won} onClick={submit}>提交读取</button>
          <p role="status" className="ms-notice">{paused?"已暂停。":notice}</p>
        </section>
      </div>
    </section>
    <aside className="game-notes"><span className="mini-label">Morton / 区间查询</span><h3>少读几段，值不值得多读几格？</h3><ol><li>地图上的每格在磁盘上占一条记录，按编号从小到大排列。</li><li>取出查询范围时，可把两段之间的空隙一并读掉，让两次读取变成一次。</li><li>同时检查读取次数、额外记录、保护格和最长单次长度。</li></ol><p>键盘可用 Tab 和 Enter。</p></aside>
  </div>;
}
