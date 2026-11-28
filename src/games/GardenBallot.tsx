// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {gardenBallotLevels} from "./gardenBallotLevels";
import {assessBallot,projects,tallyBallots,type BallotBoard} from "./gardenBallotLogic";
import "./gardenBallot.css";

const initial="每个信封选一张示例票，再开始计票。";
const labels=(list:string)=>[...list].map(c=>projects[c]).join("、")||"无";
function Rank({ranking}:{ranking:string}){
  return <span className="gb-rank" title={labels(ranking)}>{[...ranking].map(c=><i key={c} data-candidate={c}>{c}</i>)}</span>;
}
export default function GardenBallot(props:GameProps){
  return <Round key={props.level+":"+props.resetToken} {...props}/>;
}
function Round({level,paused,undoToken,hintToken,onComplete,onStatus}:GameProps){
  const board:BallotBoard=gardenBallotLevels[level]??gardenBallotLevels[0];
  const [history,setHistory]=useState<number[][]>([]);
  const [result,setResult]=useState<ReturnType<typeof tallyBallots>|null>(null);
  const [index,setIndex]=useState(0);
  const [won,setWon]=useState(false);
  const [notice,setNotice]=useState(initial);
  const selected=history.at(-1)??board.cards.map(()=>-1);
  const ready=selected.every(x=>x>=0);
  const locked=won||paused;
  const round=result?.rounds[index];
  const prior=result?.rounds[index-1];
  const last=!!result&&index===result.rounds.length-1;
  const goals=assessBallot(board,last&&result?result.rounds:[]);
  const transfer=round&&prior&&prior.out?[...round.active].flatMap(c=>{
    const gained=round.votes[c]-prior.votes[c];
    return gained>0?[projects[c]+" +"+gained]:[];
  }):[];
  const live=useRef({onStatus,onComplete});
  live.current={onStatus,onComplete};
  const seen=useRef({hintToken,undoToken});
  function report(text:string){setNotice(text);live.current.onStatus(text);}
  useEffect(()=>{live.current.onStatus(initial);},[]);
  useEffect(()=>{
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!locked&&history.length){setHistory(history.slice(0,-1));setResult(null);setIndex(0);report("已撤销上一次选票，请重新计票。");}
    }
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!paused)report(!ready?initial:round&&!last?"看最低票数，再追踪出局项目的票转给谁。":"比较第一顺位与后续顺位；如果目标未全达成，换一张票再试。");
    }
  });
  function pick(i:number,k:number){
    if(locked||selected[i]===k)return;
    setHistory([...history,selected.map((s,j)=>i===j?k:s)]);
    setResult(null);setIndex(0);report("示例票已更新。");
  }
  function show(next:ReturnType<typeof tallyBallots>,i:number){
    setIndex(i);
    if(i!==next.rounds.length-1){report("没有项目过半，查看下一轮的转票。");return;}
    if(assessBallot(board,next.rounds).every(g=>g.match)){
      report("计票结束，指定目标全部达成。");
      if(!won){setWon(true);live.current.onComplete();}
    }else report("计票结束，有目标未达成。换一张示例票再试。");
  }
  function start(){
    if(locked||!ready)return;
    const next=tallyBallots(board,selected);setResult(next);show(next,0);
  }
  return <div className="puzzle-layout garden-ballot" data-board={board.id} data-won={won}>
    <section className="gb-panel" aria-label="花园选票操作区">
      <header className="gb-head"><div><small>花园节 / 投票演练 {String(level+1).padStart(2,"0")}</small><h3>{board.title}</h3></div><span aria-hidden="true">✿</span></header>
      <div className="gb-body">
        <div className="gb-legend" aria-label="项目图例">{[...board.candidates].map(c=><span key={c}><i data-candidate={c}>{c}</i>{projects[c]}</span>)}</div>
        <section className="gb-card gb-goals" aria-label="目标清单"><h4>01 <b>目标清单</b></h4>
          <div>{goals.map(g=><article key={g.id} data-goal={g.id} data-match={last?String(g.match):""}>
            <b>{g.label}</b><span>{labels(g.expected)}</span>{last?<small>{g.match?"达成":"实际："+labels(g.actual)}</small>:null}
          </article>)}</div>
        </section>
        <section className="gb-card gb-votes" aria-label="示例票和固定票"><h4>02 <b>摆放示例票</b></h4>
          <p className="gb-note">左边是第一顺位。每个信封选 1 票。</p>
          {board.cards.map((opts,i)=><div className="gb-envelope" key={i} role="group" aria-label={"信封 "+(i+1)}>
            <b>信封 {i+1}</b>
            <div>{opts.map((rank,k)=><button type="button" key={rank} aria-label={"信封 "+(i+1)+" 选 "+rank}
              onClick={()=>pick(i,k)} aria-pressed={selected[i]===k} disabled={locked}><Rank ranking={rank}/></button>)}</div>
          </div>)}
          <details className="gb-fixed" open><summary>公开固定票 · {board.fixed.reduce((sum,[,n])=>sum+n,0)} 张</summary>
            <div>{board.fixed.map(([rank,n])=><span key={rank}><Rank ranking={rank}/><b>×{n}</b></span>)}</div>
          </details>
        </section>
        <section className="gb-card gb-tally" aria-label="计票台">
          <h4>03 <b>计票台</b>{result?<span>共 {result.total} 票 · {result.majority} 票过半</span>:null}</h4>
          <button className="gb-start" type="button" onClick={start} disabled={locked||!ready}>{result?"重新计票":"开始计票"}</button>
          {result&&round?<div className="gb-round" data-round={index+1} data-active={round.active} data-out={round.out} data-winner={round.winner}>
            <div className="gb-round-nav"><button type="button" disabled={paused||index===0} onClick={()=>show(result,index-1)}>上一轮</button>
              <b>第 {index+1} / {result.rounds.length} 轮</b>
              <button type="button" disabled={paused||last} onClick={()=>show(result,index+1)}>下一轮</button></div>
            <ul>{[...round.active].map(c=><li key={c} data-project={c} data-votes={round.votes[c]} data-out={round.out===c} data-win={round.winner===c}>
              <i data-candidate={c}>{c}</i><span>{projects[c]}</span>
              <div className="gb-bar" aria-hidden="true"><span style={{width:String(100*round.votes[c]/result.total)+"%"}}/></div>
              <strong>{round.votes[c]}</strong>
            </li>)}</ul>
            <p className="gb-round-explain">{round.winner?projects[round.winner]+"过半，计票结束。":round.ties.length>1?"最低票并列："+labels(round.ties.join(""))+"。按本题规则，字母靠后的 "+round.out+" "+projects[round.out]+"出局。":projects[round.out]+"票数最少，出局。"}</p>
            {transfer.length&&prior?<p className="gb-transfer">转票 · {projects[prior.out]} → {transfer.join("、")}</p>:null}
          </div>:<p className="gb-note">选齐所有信封后，按开始计票。</p>}
          <p role="status" className="gb-status">{paused?"已暂停。":notice}</p>
        </section>
      </div>
    </section>
    <aside className="game-notes"><span className="mini-label">排序票 / 逐轮转移</span><h3>首轮领先，不代表最终胜出。</h3>
      <ol><li>每张票只给仍在场的最高顺位。超过总票数一半才胜出，刚好一半不算。</li><li>无人过半就淘汰票数最低的项目，把它的票交给下一位仍在场的项目。</li><li>本题约定：最低分并列时按字母顺序，靠后的出局。目标中的剩余项目以产生胜者的当轮为准。</li></ol>
      <p>这是虚构的花园节演练，只操作示例票。键盘可用 Tab 和 Enter。</p>
    </aside>
  </div>;
}
