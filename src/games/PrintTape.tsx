// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {printTapeLevels} from "./printTapeLevels";
import {names,remainingCost,steps,type Op,type Step,type TapeBoard} from "./printTapeLogic";
import "./printTape.css";

const initial="从左向右校对，先看两条印带的当前格。";
const success="印带校对完成，两条都读到了末尾！";
const symbols:Record<string,string>={A:"◆",B:"●",C:"▲",D:"■",E:"✚",F:"⬟",X:"×"};
const operations:Op[]=["K","I","D","R","S"];
export default function PrintTape(props:GameProps){
  return <Round key={props.level+":"+props.resetToken} {...props}/>;
}
function Round({level,paused,hintToken,undoToken,onStatus,onComplete}:GameProps){
  const board:TapeBoard=printTapeLevels[level]??printTapeLevels[0];
  const [history,setHistory]=useState<Step[]>([]);
  const [message,setMessage]=useState(initial);
  const [won,setWon]=useState(false);
  const [preview,setPreview]=useState<Op|null>(null);
  const latest=history.at(-1)??{i:0,j:0};
  const total=history.reduce((s,a)=>s+a.cost,0),left=board.budget-total;
  const moves=steps(board,latest);
  const staged=preview!==null?moves.find(m=>m.op===preview):null;
  const live=useRef({onStatus,onComplete});
  live.current={onStatus,onComplete};
  const seen=useRef({hintToken,undoToken});
  const locked=paused||won;
  function report(text:string){setMessage(text);live.current.onStatus(text);}
  useEffect(()=>{live.current.onStatus(initial);},[]);
  useEffect(()=>{
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!locked){
        const cost=remainingCost(board,latest);
        report("余下印带至少需要 "+cost+" 点。"+(cost>left?"预算只剩 "+left+" 点，试试撤销。":"当前还有 "+left+" 点预算。"));
      }
    }
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!locked&&history.length){
        setHistory(history.slice(0,-1));setPreview(null);report("已撤销一步，印带和预算都已还原。");
      }
    }
  });
  function act(move:Step){
    if(locked) return;
    if(move.cost>left){
      report(names[move.op]+"需要 "+move.cost+" 点，预算只剩 "+left+" 点；没有移动印带。");return;
    }
    setHistory([...history,move]);
    setPreview(null);
    if(move.i===board.source.length&&move.j===board.target.length){
      setWon(true);report(success);live.current.onComplete();
    }else report(names[move.op]+"花费 "+move.cost+" 点，剩 "+(left-move.cost)+" 点。");
  }
  function tape(name:string,seq:string,pos:number,span:number){
    return <div className="pt-track" data-tape={name} data-position={pos}>
      <h4>{name}<span data-next={seq[pos]??""}>{pos===seq.length?"已读完":"当前 "+seq[pos]}</span></h4>
      <div className="pt-stamps" style={{gridTemplateColumns:"repeat("+Math.max(board.source.length,board.target.length)+",minmax(0,1fr))"}}>
        {[...seq].map((char,i)=><div key={i} className="pt-stamp" data-char={char} data-state={i<pos?"past":i===pos?"active":"next"} data-staged={span>0&&i>=pos&&i<pos+span}
          aria-label={"第 "+(i+1)+" 格 "+char+(i<pos?"，已处理":i===pos?"，当前":"")}><i aria-hidden="true">{symbols[char]??"◇"}</i><b>{char}</b></div>)}
      </div>
    </div>;
  }
  return <div className="puzzle-layout print-tape" data-board={board.id} data-won={won} data-route={history.map(s=>s.op).join("")} data-spent={total}>
    <section className="pt-panel" aria-label="印带校勘操作区">
      <header className="pt-head"><div><small>活字工房 / {String(level+1).padStart(2,"0")}</small><h3>{board.title}</h3></div><span>预算剩 <b>{left}</b> / {board.budget}</span></header>
      {tape("原带",board.source,latest.i,staged?.read.length??0)}
      {tape("目标",board.target,latest.j,staged?.print.length??0)}
      <div className="pt-tools" aria-label="校对操作">
        {operations.map((op,i)=>{
          const cost=i===0?0:board.costs[i-1],move=moves.find(m=>m.op===op);
          if(op==="S"&&cost===null) return null;
          return <button type="button" key={op} data-op={op} data-affordable={move?move.cost<=left:""} aria-label={names[op]} disabled={locked||!move}
            onFocus={()=>setPreview(op)} onBlur={()=>setPreview(null)} onMouseEnter={()=>setPreview(op)} onMouseLeave={()=>setPreview(null)}
            onClick={()=>move&&act(move)}>
            <strong>{names[op]}</strong><small>{cost} 点</small>
            <span>{move?(move.read||"∅")+" → "+(move.print||"∅"):"当前不可用"}</span>
          </button>;
        })}
      </div>
      <p className="pt-status" role="status">{paused?"已暂停。":message}</p>
      <div className="pt-log"><h4>操作记录</h4>
        {history.length?<ol>{history.map((step,i)=><li key={i}><span>{names[step.op]}</span> {step.read||"∅"} → {step.print||"∅"}</li>)}</ol>:<p>还没开始校对。</p>}
      </div>
    </section>
    <aside className="game-notes"><span className="mini-label">编辑成本 / 序列对齐</span><h3>眼前便宜，不一定全程省。</h3>
      <ol><li>保留和替换都推进两条印带。删除只推进原带；插入只推进目标。</li><li>有的关允许交换。只有原带接下来两格刚好反排于目标，才能一起交换并推进两格。</li><li>预算内读完两条印带即可。可撤销重选，不要求固定操作顺序。</li></ol>
      <p>∅ 表示这一边不读或不印。键盘用 Tab 选按钮，再按 Enter。</p>
    </aside>
  </div>;
}
