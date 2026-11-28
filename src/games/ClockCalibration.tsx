// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {clockCalibrationLevels} from "./clockCalibrationLevels";
import {compareReadings,dialLabels,matchingNeighbor,parseTime,type ClockBoard} from "./clockCalibrationLogic";
import "./clockCalibration.css";

const intro="用同一个经过时间，对照每只表的记录。";
const complete="校准完成！每一条读数都核对过了。";
type Draft={raw:string;fault:number|null};
export default function ClockCalibration(props:GameProps){
  return <Round key={props.level+":"+props.resetToken} {...props}/>;
}
function Dial({period,record,actual}:{period:number;record:number;actual:number|null}){
  const point=(n:number,radius:number)=>{
    const rad=n*Math.PI*2/period-Math.PI/2;
    return [46+Math.cos(rad)*radius,46+Math.sin(rad)*radius] as const;
  };
  const [rx,ry]=point(record,32),[ax,ay]=point(actual??0,21);
  return <svg viewBox="0 0 92 92" className="cc-dial" aria-hidden="true">
    <circle cx="46" cy="46" r="38" className="cc-rim"/>
    {Array.from({length:period},(_,i)=>{
      const [x,y]=point(i,29),[x2,y2]=point(i,35);
      return <line key={i} x1={x} y1={y} x2={x2} y2={y2} className={i===0?"cc-zero":"cc-tick"}/>;
    })}
    {actual!==null&&<line x1="46" y1="46" x2={ax} y2={ay} className="cc-hand"/>}
    <circle cx="46" cy="46" r="3" className="cc-hub"/>
    <circle cx={rx} cy={ry} r="4.5" className="cc-record-mark"/>
  </svg>;
}
function Round({level,paused,hintToken,undoToken,onStatus,onComplete}:GameProps){
  const board:ClockBoard=clockCalibrationLevels[level]??clockCalibrationLevels[0];
  const [min,max]=board.window;
  const [draft,setDraft]=useState<Draft>({raw:String(min),fault:null});
  const [history,setHistory]=useState<Draft[]>([]);
  const [focus,setFocus]=useState(0);
  const [message,setMessage]=useState(intro);
  const [won,setWon]=useState(false);
  const [checked,setChecked]=useState(0);
  const live=useRef({onStatus,onComplete});
  live.current={onStatus,onComplete};
  const seen=useRef({hintToken,undoToken});
  const t=parseTime(draft.raw,board.window);
  const comparisons=t===null?null:compareReadings(board,t);
  const mismatches=comparisons?.flatMap((r,i)=>r.match?[]:[i])??[];
  const locked=paused||won;
  const [period,record]=board.dials[focus];
  const previous=t===null?null:matchingNeighbor(board.window,period,record,t,-1);
  const next=t===null?null:matchingNeighbor(board.window,period,record,t,1);
  function report(text:string){setMessage(text);live.current.onStatus(text);}
  function update(change:Partial<Draft>){
    if(locked) return;
    const target={...draft,...change};
    if(target.raw===draft.raw&&target.fault===draft.fault) return;
    setHistory([...history.slice(-79),draft]);
    setDraft(target);
    report("预览已更新，检查后才算提交。");
  }
  useEffect(()=>{live.current.onStatus(intro);},[]);
  useEffect(()=>{
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!locked){
        if(t===null) report("先填入 "+min+" 到 "+max+" 之间的整数。");
        else if(mismatches.length>board.faults){
          const i=mismatches[0],r=comparisons![i];
          setFocus(i);
          report(dialLabels[i]+"表每 "+r.period+" 格回到 0；试算得到 "+r.actual+"，记录是 "+r.record+"。");
        }else if(board.faults&&mismatches.length===1) report("只剩一条记录不符。对照各表读数，再标出被记错的表。");
        else report("核对记录后按检查提交。");
      }
    }
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!locked&&history.length){
        setDraft(history[history.length-1]);setHistory(history.slice(0,-1));report("已撤销上次修改。");
      }
    }
  });
  function check(){
    if(locked) return;
    if(t===null){report("请输入 "+min+" 到 "+max+" 之间的整数。");return;}
    if(board.faults&&draft.fault===null){report("先标出一条你认为记错的记录。");return;}
    setChecked(v=>v+1);
    if(mismatches.length!==board.faults){
      report("有 "+mismatches.length+" 条读数不符，这关需要恰好 "+board.faults+" 条。");return;
    }
    if(board.faults&&draft.fault!==mismatches[0]){
      report("只有一条读数不符，但不是你标出的那一条。");return;
    }
    setWon(true);report(complete);live.current.onComplete();
  }
  return <div className="puzzle-layout clock-calibration" data-board={board.id} data-won={won} data-checked={checked}>
    <form className="cc-panel" aria-label="校准钟楼操作区" onSubmit={e=>{e.preventDefault();check();}}>
      <header className="cc-head"><h3>{board.title}</h3><b>{min}–{max} 格</b></header>
      <div className="cc-time">
        <label htmlFor="cc-time">经过时间</label>
        <div>
          <button type="button" aria-label="减少一格" disabled={locked||t===null||t<=min} onClick={()=>update({raw:String(t!-1)})}>−</button>
          <input id="cc-time" type="text" inputMode="numeric" maxLength={8} autoComplete="off" aria-invalid={t===null} disabled={locked}
            value={draft.raw} onChange={e=>update({raw:e.target.value})} onKeyDown={e=>{
              if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();if(t!==null)update({raw:String(Math.max(min,Math.min(max,t+(e.key==="ArrowUp"?1:-1))))});}
            }}/>
          <button type="button" aria-label="增加一格" disabled={locked||t===null||t>=max} onClick={()=>update({raw:String(t!+1)})}>+</button>
        </div>
      </div>
      <p className="cc-rule">{board.faults===0?"每只表都应与记录一致。":"恰好一条记录不符。找出经过时间，并标出那只表。"}</p>
      <div className="cc-dials">
        {board.dials.map(([p,r],i)=>{
          const actual=comparisons?.[i].actual??null,match=comparisons?.[i].match;
          return <article className="cc-card" key={i} data-dial={i} data-match={match??""} data-actual={actual??""}>
            <h4>{dialLabels[i]}表 <small>{p} 格一圈</small></h4>
            <Dial period={p} record={r} actual={actual}/>
            <dl><div><dt>记录</dt><dd>{r}</dd></div><div><dt>试算</dt><dd>{actual??"—"}</dd></div></dl>
            <p className="cc-label">{match===undefined?"待输入":match?"✓ 相符":"× 不符"}</p>
            <button className="cc-cycle-btn" type="button" aria-pressed={focus===i} disabled={locked} onClick={()=>setFocus(i)}>看{dialLabels[i]}表循环</button>
            {board.faults===1&&<button type="button" className="cc-fault" aria-label={"标记"+dialLabels[i]+"表"} aria-pressed={draft.fault===i} disabled={locked}
              onClick={()=>update({fault:draft.fault===i?null:i})}>{draft.fault===i?"已标记":"标为错记"}</button>}
          </article>;
        })}
      </div>
      <section className="cc-cycles" aria-label="查看记录的重复时间">
        <h4>{dialLabels[focus]}表的循环</h4>
        {t===null?<p>填好时间后可前后跳到相同的记录读数。</p>:<p>{t} 格 = {Math.floor(t/period)} 圈 × {period} 格 + {t%period} 格。找记录 <b>{record}</b> 的出现时间：</p>}
        <div>
          <button type="button" disabled={locked||previous===null} onClick={()=>update({raw:String(previous)})}>上一处{previous===null?"":" · "+previous}</button>
          <button type="button" disabled={locked||next===null} onClick={()=>update({raw:String(next)})}>下一处{next===null?"":" · "+next}</button>
        </div>
      </section>
      <footer className="cc-footer"><p role="status" className="cc-status">{paused?"已暂停。":message}</p><button type="submit" disabled={locked}>检查</button></footer>
    </form>
    <aside className="game-notes cc-notes"><span className="mini-label">周期 / 余数</span><h3>一圈走完，读数回到零。</h3>
      <p>例如 5 格一圈，走了 11 格：两圈用去 10 格，刻盘指向 1。周期不同的表，读数却来自同一段时间。</p>
      <p>金点是记录，青色指针是试算。用数字读数核对，别只看指针位置。键盘可输入数字或用 ↑ ↓ 调整，再按 Enter 检查。</p>
    </aside>
  </div>;
}
