// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {latticeSurveyLevels} from "./latticeSurveyLevels";
import {dots,mark,measureSurvey,pair,type Dot,type SurveyBoard} from "./latticeSurveyLogic";
import "./latticeSurvey.css";

const intro="按字母顺序围出一块地，再提交测绘。";
const xy=([x,y]:Dot):Dot=>[30+x*39,30+(6-y)*39];
const svgPoint=(p:Dot)=>xy(p).join(",");
const axis=[0,1,2,3,4,5,6];
export default function LatticeSurvey(props:GameProps){
  return <Round key={props.level+":"+props.resetToken} {...props}/>;
}
function Round({level,paused,undoToken,hintToken,onComplete,onStatus}:GameProps){
  const board:SurveyBoard=latticeSurveyLevels[level]??latticeSurveyLevels[0];
  const [history,setHistory]=useState<number[][]>([]);
  const [notice,setNotice]=useState(intro);
  const [won,setWon]=useState(false);
  const selected=history.at(-1)??board.choices.map(()=>0);
  const points=board.choices.map((choices,i)=>choices[selected[i]]);
  const m=measureSurvey(points);
  const areaMatch=!m.fault&&m.area2===board.area2;
  const boundaryMatch=!m.fault&&(board.boundary===undefined||m.boundary===board.boundary);
  const locked=paused||won;
  const live=useRef({onComplete,onStatus});
  live.current={onComplete,onStatus};
  const seen=useRef({hintToken,undoToken});
  function report(text:string){setNotice(text);live.current.onStatus(text);}
  useEffect(()=>{live.current.onStatus(intro);},[]);
  useEffect(()=>{
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!locked&&history.length){setHistory(history.slice(0,-1));report("已还原上一个桩位。");}
    }
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!locked)report(m.fault?"先拉开红线，检查每条边是否只在相邻桩处相接。":!areaMatch?"先看面积的差，再试移动最能改变围地大小的桩。":!boundaryMatch?"找斜边上未标字母的空心点。它们也计入边界。":"目标已达到，按提交确认。");
    }
  });
  function pick(i:number,k:number){
    if(locked||selected[i]===k)return;
    setHistory([...history,selected.map((s,j)=>i===j?k:s)]);
    report("桩位已更新，检查边界与目标。");
  }
  function submit(){
    if(locked)return;
    if(m.fault){report("边界无效："+m.fault);return;}
    if(!areaMatch||!boundaryMatch){report(!areaMatch&&!boundaryMatch?"面积和边界点数都不符。":!areaMatch?"面积不符，调整桩位再试。":"边界点数不符，调整桩位再试。");return;}
    setWon(true);report("测绘完成，所有目标都达成！");live.current.onComplete();
  }
  return <div className="puzzle-layout lattice-survey" data-board={board.id} data-won={won} data-concave={m.concave} data-valid={!m.fault} data-area2={m.fault?"":m.area2} data-boundary={m.fault?"":m.boundary} data-interior={m.fault?"":m.insideDots.length}>
    <section className="ls-panel" aria-label="格点测绘操作区">
      <header className="ls-head"><div><small>野外测量册 / {String(level+1).padStart(2,"0")}</small><h3>{board.title}</h3></div><span aria-hidden="true">⌖</span></header>
      <div className="ls-body">
        <section className="ls-map" aria-label="格点上的围地">
          <svg viewBox="0 0 296 296" role="img" aria-label={points.map((p,i)=>mark[i]+pair(p)).join("，")+"。"+(m.fault||"面积 "+m.area2/2+"，边界点 "+m.boundary)}>
            <title>测绘格点，横轴向右，纵轴向上</title>
            <rect x="12" y="12" width="274" height="274" rx="10" className="ls-paper"/>
            {axis.map(n=><g key={n} className="ls-grid">
              <path d={"M"+(30+n*39)+" 30V264M30 "+(30+n*39)+"H264"}/>
              <text x={30+n*39} y="281">{n}</text><text x="15" y={34+(6-n)*39}>{n}</text>
            </g>)}
            {dots.map(p=><circle key={pair(p)} cx={xy(p)[0]} cy={xy(p)[1]} r="2" className="ls-dot"/>)}
            {!m.fault?<polygon className="ls-fill" points={points.map(svgPoint).join(" ")}/>:null}
            {m.edges.map(({a,b},i)=><line key={i} className="ls-edge" data-bad={m.bad.has(i)} x1={xy(a)[0]} y1={xy(a)[1]} x2={xy(b)[0]} y2={xy(b)[1]}/>)}
            {m.edgeDots.map(p=><circle key={pair(p)} cx={xy(p)[0]} cy={xy(p)[1]} r="5.5" className="ls-ring"/>)}
            {m.insideDots.map(p=><circle key={pair(p)} cx={xy(p)[0]} cy={xy(p)[1]} r="3.5" className="ls-inside"/>)}
            {points.map((p,i)=><g key={i}><circle cx={xy(p)[0]} cy={xy(p)[1]} r="4" className="ls-stake"/><text x={xy(p)[0]+(p[0]===6?-12:10)} y={xy(p)[1]-8} className="ls-letter">{mark[i]}</text></g>)}
          </svg>
          <p className="ls-key"><span>○ 边界格点</span><span>● 内部格点</span><span>A–E 测量桩</span></p>
          <p className="ls-key ls-edge-note">两桩之间的空心圈，也算一个边界点。</p>
          {m.fault?<p className="ls-fault">边界无效 · {m.fault}</p>:null}
        </section>
        <section className="ls-plan" aria-label="目标和桩位">
          <div className="ls-targets">
            <div data-target="area" data-match={areaMatch}><small>面积 · 平方格</small><strong>{m.fault?"—":m.area2/2}</strong><span>目标 {board.area2/2}</span></div>
            {board.boundary!==undefined?<div data-target="boundary" data-match={boundaryMatch}><small>边界点</small><strong>{m.fault?"—":m.boundary}</strong><span>目标 {board.boundary}</span></div>:null}
            <div data-target="inside"><small>内部点</small><strong>{m.fault?"—":m.insideDots.length}</strong><span>观察</span></div>
          </div>
          <h4>桩位 <span>(横坐标, 纵坐标)</span></h4>
          {board.choices.map((opts,i)=><div key={i} className="ls-row" role="group" aria-label={"桩 "+mark[i]}>
            <b>{mark[i]}</b>
            <div>{opts.map((p,k)=><button type="button" key={pair(p)} disabled={locked} aria-pressed={selected[i]===k}
              aria-label={mark[i]+" 选 "+pair(p)} onClick={()=>pick(i,k)}>{pair(p)}</button>)}</div>
          </div>)}
        </section>
      </div>
      <footer className="ls-footer"><p role="status" className="ls-status">{paused?"已暂停。":notice}</p>
        <button type="button" onClick={submit} disabled={locked}>提交测绘</button>
      </footer>
    </section>
    <aside className="game-notes"><span className="mini-label">坐标 / 格点几何</span><h3>斜边上也可能有格点。</h3>
      <p>依次连 A、B、C……，最后回到 A。各桩必须转弯，不相邻的边不能相碰。先画出合法边界，再看面积和边界点数。</p>
      <p>边界上的空心点每个只数一次，包括桩和它们之间的格点。内部点用实心表示，不算在边界里。键盘可用 Tab 和 Enter。</p>
    </aside>
  </div>;
}
