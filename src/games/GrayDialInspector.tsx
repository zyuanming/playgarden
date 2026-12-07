// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import {Gauge} from "lucide-react";
import type {GameProps} from "../lib/types";
import {grayBoards} from "./grayDialBoards";
import {bits,equals,inspectDisk,matchingHistories,passes,readEdge,replay,sampledWords,trackNames,type Evidence,type GrayBoard,type History,type Trace} from "./grayDialRules";
import "./grayDialInspector.css";

const save="playgarden.gray-dial-inspector.v1";
const abc=(i:number)=>String.fromCharCode(65+i);
const list=(words:number[],width:number)=>words.map(w=>bits(w,width)).join(" → ");
const poses=(slots:number[])=>slots.map(s=>s+" 格").join("、");
const hints=[
  "三个读头分别取自己那一位，再用整串数字查屏幕格号。",
  "看看 3 格和 4 格的三位里，到底哪些位不一样。",
  "高位留在出发格，其余两位到了目的格。出发格现在是 4。",
  "只有一位不同，两侧混读也只能读出接缝两边的字样。",
  "按物理格顺序检查，别漏掉最后一格回到第 0 格。",
  "一张长码盘裁短，末格就变了。试着提交方案 A，看最后一道接缝。",
  "闭环通过不等于屏幕地址也对。对照格号查一遍 100。",
  "滑杆不能从末端直接跳回开头。只检查相邻的格。",
  "机械走过的格数可以多于采样次数。",
  "锁住的轴没有换格。看哪一位在哪一拍翻转。",
  "就算采样数字相同，也要逐一核对三个读头的格号。",
  "没有采样的拍数并不是没走过。单独重放四份维修记录。",
];
function expansionHint(b:GrayBoard){
  switch(b.kind){
    case "boundary":return b.mask===undefined?"每个读头都有两侧可选。先找所有可能的字样，再换算格号。":"每个读头只取自己那一位。拼完字样，再按当前码盘查格号。";
    case "disk":return "顺着格号核对相邻字样；圆盘要回到零格。有指定字样时还要核对它显示为哪一格。";
    case "trace":return "只记录已采样的拍数；如果指定了读头的格号，也要逐一核对。";
    case "evidence":return "依次重放每份记录，只比较已采样的字样。找齐所有可能。";
  }
}
const intro="检查读头和码盘，选一张方案提交。";
function Dial({disk,width,edge,linear=false}:{disk:number[];width:number;edge?:number[];linear?:boolean}){
  const radius=(i:number)=>46+i*14;
  const pos=(r:number,i:number)=>{const angle=(i/disk.length)*2*Math.PI-Math.PI/2;return [100+r*Math.cos(angle),100+r*Math.sin(angle)];};
  const arc=(r:number,i:number)=>{
    const [x,y]=pos(r,i-.44),[xx,yy]=pos(r,i+.44);
    return "M "+x+" "+y+" A "+r+" "+r+" 0 0 1 "+xx+" "+yy;
  };
  return <div className="gd-map">
    {!linear&&<svg className="gd-dial" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="98" fill="#102737"/>
      {disk.map((w,i)=><g key={i}>{[...bits(w,width)].map((bit,t)=>
        <path key={t} d={arc(radius(width-t-1),i)} fill="none" stroke={bit==="1"?"#79dec2":"#426173"} strokeWidth="9"/>
      )}{(()=>{const [x,y]=pos(34,i);return <text x={x} y={y} fill={edge?.includes(i)?"#ffe29c":"#c1dce0"} dominantBaseline="middle" textAnchor="middle" fontSize={disk.length>10?7:10} fontWeight={edge?.includes(i)?800:500}>{i}</text>;})()}</g>)}
      <circle cx="100" cy="100" r="11" fill="#f4bf5c"/><path d="M100 90v11" stroke="#102737" strokeWidth="2"/>
    </svg>}
    <div className="gd-map-key">
      <small>{linear?"从左到右依次排列":"从 0 格顺时针。外圈是高位，亮格为 1。"}</small>
      <div className="gd-cells" aria-label="物理格号和码盘字样">{disk.map((w,i)=><div key={i} data-sector={i} data-edge={edge?.includes(i)||undefined}><span>{i} 格</span><b>{bits(w,width)}</b></div>)}</div>
    </div>
  </div>;
}
function HistoryView({board,history,reveal=false}:{board:Trace|Evidence;history:History;reveal?:boolean}){
  const names=trackNames(board.width);
  return <ol className="gd-timeline">{replay(board,history).map(row=><li key={row.tick} data-tick={row.tick+1} data-sampled={row.sampled}>
    <small>第 {row.tick+1} 拍</small>
    <strong>{history.heads?"读头 "+row.tracks.join(" / ")+" 格":"轴在第 "+row.sector+" 格"}</strong>
    {row.mask>0&&<small>故障：{names.filter((_,i)=>(row.mask&(1<<(board.width-i-1)))!==0).join("、")}翻转</small>}
    <span>{row.sampled?reveal?<b data-sample>{bits(row.word,board.width)}</b>:"已采样":"未采样"}</span>
  </li>)}</ol>;
}
export default function GrayDialInspector(p:GameProps){
  return <Round key={p.level+":"+p.resetToken} {...p}/>;
}
function Round({level,paused,freshStart,hintToken,undoToken,onComplete,onStatus}:GameProps){
  const b=grayBoards[level]??grayBoards[0],key=save+".round."+level;
  const [choice,setChoice]=useState<number|null>(()=>{
    if(!freshStart)try{const s=localStorage.getItem(key);if(s!==null&&/^[0-3]$/.test(s))return Number(s);}catch{/* optional */}
    return null;
  });
  const [result,setResult]=useState<"pending"|"pass"|"fail">("pending"),[note,setNote]=useState("");
  const seen=useRef({hintToken,undoToken}),cb=useRef({onStatus,onComplete});cb.current={onStatus,onComplete};
  const locked=paused||result==="pass",checked=result!=="pending";
  function say(s:string){setNote(s);cb.current.onStatus(s);}
  function choose(next:number|null){
    if(locked)return;
    setChoice(next);setResult("pending");say(next===null?"已撤销选择。":"已选方案 "+abc(next)+"。");
  }
  function submit(){
    if(locked||choice===null)return;
    const pass=passes(b,choice);setResult(pass?"pass":"fail");
    say(pass?"校验通过。":"校验未通过。看回放找出差别，再换一张方案。");
    if(pass)cb.current.onComplete();
  }
  useEffect(()=>{cb.current.onStatus(intro);},[]);
  useEffect(()=>{try{if(choice===null||result==="pass")localStorage.removeItem(key);else localStorage.setItem(key,String(choice));}catch{/* optional */}},[choice,key,result]);
  useEffect(()=>{
    if(hintToken!==seen.current.hintToken){seen.current.hintToken=hintToken;if(!locked)say(hints[level]??expansionHint(b));}
    if(undoToken!==seen.current.undoToken){seen.current.undoToken=undoToken;choose(null);}
  });
  const edge=b.kind==="boundary"?readEdge(b):null;
  const diskAudit=b.kind==="disk"&&choice!==null?inspectDisk(b,b.cards[choice]):null;
  const trace=b.kind==="trace"&&choice!==null?b.cards[choice]:null;
  const possible=b.kind==="evidence"&&checked?matchingHistories(b):[];
  const traceHeadsOK=b.kind!=="trace"||!b.heads||!!trace?.heads&&equals(trace.heads,b.heads);
  function cardCopy(i:number){
    switch(b.kind){
      case "boundary":{const c=b.cards[i];return typeof c==="number"?"显示第 "+c+" 格":poses(c);}
      case "disk":return b.cards[i].map(w=>bits(w,b.width)).join(" · ");
      case "trace":{const h=b.cards[i];return h.heads?"读头 "+h.heads.join(" / ")+" 格":h.steps.join(" → ")+" 格；采第 "+h.sampled.map(t=>t+1).join("、")+" 拍"+(h.flip?"；第 "+(h.flip[0]+1)+" 拍"+trackNames(b.width).filter((_,i)=>h.flip![1]&(1<<(b.width-i-1))).join("、")+"翻转":"");}
      case "evidence":return "保留记录 "+b.cards[i].map(abc).join("、");
    }
  }
  return <div className="puzzle-layout gray-dial-inspector" data-level={level+1} data-result={result}>
    <section className="gd-paper" aria-label="旋钮校验工作区">
      <header className="gd-head"><div><small>转轴工坊 / 编码读头</small><h3>{b.title}</h3></div><Gauge size={30} aria-hidden="true"/></header>
      <div className="gd-body">
        <p className="gd-prompt">{b.prompt}</p>
        <section className="gd-box"><h4>{b.kind==="disk"?"01 / 验收要求":"01 / 读头和码盘"}</h4>
          {b.kind==="disk"?<p>{b.slots} 格 · 字样不可重复 · 每道相邻接缝恰好变一位。{b.circular?"圆盘还要验末格 → 第 0 格。":"标尺有挡块，不验末格 → 第 0 格。"}{b.required?"还要核对字样和屏幕格号的对应。":""}</p>:
            <Dial disk={b.disk} width={b.width} edge={b.kind==="boundary"?b.edge:undefined}/>}
          {b.kind==="boundary"&&<p className="gd-edge" data-edge-label>方向：第 {b.edge[0]} 格 <b>{bits(b.disk[b.edge[0]],b.width)}</b> → 第 {b.edge[1]} 格 <b>{bits(b.disk[b.edge[1]],b.width)}</b></p>}
          {edge?.heads&&<div className="gd-tags">{edge.heads.map(h=><span key={h.name}>{h.name}看第 {h.sector} 格{checked?"，读 "+h.bit:""}</span>)}</div>}
          {(b.kind==="trace"||b.kind==="evidence")&&<p className="gd-observed" data-observed>收到：<strong>{list(b.expected,b.width)}</strong></p>}
          {b.kind==="evidence"&&<div className="gd-histories">{b.histories.map((h,i)=><article key={i} data-history={abc(i)}>
            <b>记录 {abc(i)}</b><HistoryView board={b} history={h} reveal={checked}/>
            {checked&&<span className="gd-chip" data-match={possible.includes(i)}>{possible.includes(i)?"符合采样":"不符合采样"}</span>}
          </article>)}</div>}
        </section>
        <section className="gd-box"><h4>02 / 选方案</h4>
          <div className="gd-cards">{b.cards.map((_,i)=><button key={i} data-card={i+1} type="button" aria-pressed={i===choice} disabled={locked} onClick={()=>choose(i)}>
            <b>方案 {abc(i)}</b><span>{cardCopy(i)}</span>
          </button>)}</div>
          <div className="gd-actions"><button type="button" disabled={locked||choice===null} onClick={submit}>提交校验</button>
            <button type="button" disabled={locked||choice===null} onClick={()=>choose(null)}>撤销选择</button></div>
          <p role="status" className="gd-status">{note||(choice===null?intro:"已恢复上次选的方案。")}</p>
        </section>
        {choice!==null&&(checked||b.kind==="disk")&&<section className="gd-box gd-report" aria-label="校验回放">
          <h4>03 / {checked?"校验回放":"方案预览"}</h4>
          {b.kind==="disk"&&<><Dial disk={b.cards[choice]} width={b.width} linear={!b.circular}/>
            {checked&&diskAudit&&<>
              <p data-size={diskAudit.sizeOK}>格数：{b.cards[choice].length} / {b.slots}</p>
              {diskAudit.duplicates.length>0&&<p data-duplicate>重复字样：{diskAudit.duplicates.map(w=>bits(w,b.width)).join("、")}</p>}
              {b.required&&<p data-map={diskAudit.mapOK}>{bits(b.required[0],b.width)}：{diskAudit.display===null||diskAudit.display<0?"没有这个字样":"显示第 "+diskAudit.display+" 格"}（目标 {b.required[1]} 格）</p>}
              <ol className="gd-jumps">{diskAudit.jumps.map(j=><li key={j.i} data-seam={j.seam} data-flips={j.count}>
                <strong>{j.seam?"回零接缝":j.i+" → "+(j.i+1)+" 格"}</strong> <code>{bits(j.from,b.width)} → {bits(j.to,b.width)}</code>
                <span>{j.count===1?"通过 · 1 位":"未通过 · "+j.count+" 位"}</span>
              </li>)}</ol>
              {level===5&&<p>裁短不影响前几道接缝，却换掉了回到 0 格前的最后一格。</p>}
              {level===7&&<p>一位翻转会交换亮位总数的奇偶；五步后奇偶不同，不能绕回原来的字样。直线不需要回头。</p>}
            </>}
          </>}
          {edge&&<>{edge.display===null?<p data-wrap>可能字样 {edge.words.map(w=>bits(w,b.width)).join("、")}，对应第 {edge.possible.join("、")} 格。</p>:
            <p data-read={edge.word}>拼出 <strong>{bits(edge.word!,b.width)}</strong>，按本张码盘查到第 {edge.display} 格。</p>}</>}
          {b.kind==="trace"&&trace&&<><HistoryView board={b} history={trace} reveal/><p data-trace>采样：<strong>{list(sampledWords(b,trace),b.width)}</strong></p>
            {b.heads&&<p data-heads={traceHeadsOK}>{traceHeadsOK?"读头位置均符合试验要求。":"这份单子的读头位置和试验指定的位置不同。"}</p>}</>}
          {b.kind==="evidence"&&<p data-evidence={possible.map(abc).join("")}>符合记录 {possible.map(abc).join("、")}。{b.expected.length===1?"只有一拍：没采到的经过不能凭这一拍断定。":"这次有 "+b.expected.length+" 拍：必须和每一拍的字样及先后顺序都对得上。"}</p>}
          {checked&&result==="pass"&&level===4&&<p>相邻格只改一位的排列叫格雷码。用在圆盘时，回零处也得检查。</p>}
        </section>}
      </div>
    </section>
  </div>;
}
