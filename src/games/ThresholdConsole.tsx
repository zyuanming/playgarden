// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import {Radio} from "lucide-react";
import type {GameProps} from "../lib/types";
import {thresholdBoards} from "./thresholdConsoleBoards";
import {candidate,measure,word,type Rule,type State} from "./thresholdConsoleRules";
import "./thresholdConsole.css";

const save="playgarden.threshold-console.v1";
const intro="选一张方案，再逐拍回放或提交核对。";
const name=(i:number)=>"方案 "+String.fromCharCode(65+i);
const compare=(r:Rule,on:boolean)=>on?(r.direction==="high"?"≥":"≤"):(r.direction==="high"?"≤":"≥");
const unit=(rule:Rule)=>rule.direction==="low"?" 距离单位":" °C";
const textState=(rule:Rule,raw:string|undefined)=>raw==="0"||raw==="1"?word(rule,Number(raw) as State):"未记";
function Markers({rule,value,readings}:{rule:Rule;value?:number;readings:(number|null)[]}){
  const numbers=[rule.on,rule.off,...readings.filter((x):x is number=>x!==null)];
  const min=Math.min(...numbers)-8,max=Math.max(...numbers)+8;
  const at=(x:number)=>100*(x-min)/(max-min);
  return <div className="tc-meter" aria-hidden="true">
    <i className="tc-band" style={{left:at(Math.min(rule.on,rule.off))+"%",width:Math.abs(at(rule.off)-at(rule.on))+"%"}}/>
    <i className="tc-mark" style={{left:at(rule.on)+"%"}} data-mark="on"/>
    <i className="tc-mark" style={{left:at(rule.off)+"%"}} data-mark="off"/>
    {value!==undefined&&<i className="tc-needle" style={{left:at(value)+"%"}}/>}
  </div>;
}
function RulePlaque({rule,reading,readings,state}:{rule:Rule;reading?:number;readings:(number|null)[];state?:State}){
  const shown=state??rule.initial;
  return <div className="tc-console">
    <div className="tc-display" data-signal={shown}>
      <span className="tc-lamp"/><div><small>{reading===undefined?"开机状态":"本拍输入 "+measure(reading)+unit(rule)}</small><strong>{word(rule,shown)}</strong></div>
    </div>
    <Markers rule={rule} value={reading} readings={readings}/>
    <div className="tc-marks">
      <span data-limit="on">{rule.direction==="low"?"显示线":"开启线"} <b>{compare(rule,true)} {measure(rule.on)}</b>{unit(rule)}</span>
      <span data-limit="off">{rule.direction==="low"?"隐藏线":"关闭线"} <b>{compare(rule,false)} {measure(rule.off)}</b>{unit(rule)}</span>
    </div>
    <p className="tc-initial">开机：<b>{word(rule,rule.initial)}</b> · {rule.samples>1?"连续 "+rule.samples+" 拍越过同一道线才切换":"一拍越线即切换"}。两线之间沿用上拍状态。</p>
  </div>;
}
export default function ThresholdConsole(p:GameProps){return <Round key={p.level+":"+p.resetToken} {...p}/>;}
function Round({level,paused,freshStart,hintToken,undoToken,onComplete,onStatus}:GameProps){
  const b=thresholdBoards[level]??thresholdBoards[0],key=save+".round."+b.id;
  const [pick,setPick]=useState<number|null>(()=>{
    if(!freshStart)try{const s=localStorage.getItem(key);if(s!==null&&/^[0-3]$/.test(s))return Number(s);}catch{/* optional */}
    return null;
  });
  const [logIndex,setLogIndex]=useState(0),[cursor,setCursor]=useState(0);
  const [result,setResult]=useState<"pending"|"pass"|"fail">("pending"),[note,setNote]=useState("");
  const handles=useRef({onComplete,onStatus});handles.current={onComplete,onStatus};
  const seen=useRef({hintToken,undoToken});
  const checked=result!=="pending",locked=paused||result==="pass";
  const test=pick===null?null:candidate(b,pick);
  const mode=b.kind==="cases"?b.cards[0]:b.rule;
  const rule=test?.rule??(b.kind==="cases"?null:b.rule);
  const baseLog=b.kind==="cases"?b.logs[logIndex]:b.kind==="trace"?{readings:b.readings,required:""}:{readings:[null,...b.suffix],required:b.required};
  const log=test?.logs[logIndex]??baseLog;
  const report=test?.reports[logIndex]??null;
  const current=cursor>0?report?.ticks[cursor-1]:undefined;
  function say(txt:string){setNote(txt);handles.current.onStatus(txt);}
  function choose(index:number|null){
    if(locked)return;
    setPick(index);setCursor(0);setLogIndex(0);setResult("pending");
    say(index===null?"已撤销方案。":"已选"+name(index)+"。");
  }
  function submit(){
    if(locked||!test)return;
    setResult(test.pass?"pass":"fail");
    say(test.pass?"核对通过。":"没有对上，看看每卷最早出现分歧的一拍。");
    if(test.pass)handles.current.onComplete();
  }
  function move(next:number){if(!paused&&report)setCursor(Math.min(report.ticks.length,Math.max(0,next)));}
  useEffect(()=>{handles.current.onStatus(intro);},[]);
  useEffect(()=>{try{if(pick===null||result==="pass")localStorage.removeItem(key);else localStorage.setItem(key,String(pick));}catch{/* optional */}},[key,pick,result]);
  useEffect(()=>{
    if(hintToken!==seen.current.hintToken){seen.current.hintToken=hintToken;if(!locked)say(b.hint);}
    if(undoToken!==seen.current.undoToken){seen.current.undoToken=undoToken;choose(null);}
  });

  const instructions=b.kind==="trace"?"按读数顺序，选出每一拍会出现的状态。":b.kind==="missing"?"第一拍的读数被擦掉了。选一个读数填进去，让整卷输出和记录一致。":"选一块控制板，让它重放每一卷记录。标着「未记」的状态不参与核对。";
  const explanations=current?.switched?"达到切换条件，状态改变。":current?.requests&&rule?"连续 "+current.count+" / "+rule.samples+" 拍，还没切换。":current?.cleared?"这拍不再越线，连续计数清零。":"没达到切换条件，沿用原状态。";
  return <div className="puzzle-layout threshold-console" data-level={b.id} data-result={result}>
    <section className="tc-paper" aria-label="双门槛控制实验台">
      <header className="tc-head"><div><small>传感器工坊 / 回放记录</small><h3>{b.title}</h3></div><Radio size={29} aria-hidden="true"/></header>
      <div className="tc-body">
        <p className="tc-intro">{instructions}</p>
        <section className="tc-box"><h4>01 / 选方案</h4>
          <div className="tc-cards">{b.cards.map((card,i)=><button key={i} type="button" data-card={i+1} aria-pressed={pick===i} disabled={locked} onClick={()=>choose(i)}>
            <b>{name(i)}</b>
            {typeof card==="number"?<span>第一拍 {measure(card)}{unit(mode)}</span>:typeof card==="string"?<span className="tc-strip">{[...card].map((bit,j)=><span key={j}>{textState(mode,bit)}</span>)}</span>:
              <span className="tc-card-rule"><span>{word(card,1)} {compare(card,true)} {measure(card.on)} · {word(card,0)} {compare(card,false)} {measure(card.off)}</span><span>开机 {word(card,card.initial)} · 连续 {card.samples} 拍</span></span>}
          </button>)}</div>
          <div className="tc-actions"><button type="button" disabled={locked||!test} onClick={submit}>提交核对</button><button type="button" disabled={locked||!test} onClick={()=>choose(null)}>撤销选择</button></div>
          <p role="status" className="tc-status">{note||(test?"已恢复上次选的方案。":intro)}</p>
        </section>
        <section className="tc-box"><h4>02 / {b.kind==="trace"?"读数与状态":"实验记录"}</h4>
          {b.kind==="cases"&&b.logs.length>1&&<div className="tc-logs" aria-label="实验记录卷">{b.logs.map((_,i)=><button type="button" key={i} data-log={i+1} aria-pressed={i===logIndex} disabled={paused}
            onClick={()=>{setLogIndex(i);setCursor(0);}}>第 {i+1} 卷</button>)}</div>}
          {rule?<RulePlaque rule={rule} reading={current?.value} state={current?.state} readings={log.readings}/>:<p>选一块控制板后，这里会显示两条门槛和开机状态。</p>}
          <div className="tc-beats" aria-label="按顺序排列的读数和状态">{log.readings.map((value,i)=>{
            const tick=report?.ticks[i],reveal=checked||cursor>i;
            const obs=log.required[i],miss=checked&&report?.miss===i;
            return <article key={i} data-beat={i+1} data-read={value===null?"missing":measure(value)} data-actual={reveal?tick?.state:undefined} data-conflict={miss||undefined} data-current={cursor===i+1||undefined}>
              <small>第 {i+1} 拍</small><b>{value===null?"缺读数":measure(value)}</b>
              {(obs!==undefined&&(b.kind!=="trace"||test))&&<span>{b.kind==="trace"?"猜":"记"}：{textState(mode,obs)}</span>}
              {reveal&&tick&&rule&&<span>实：{word(rule,tick.state)}</span>}
              {miss&&<small className="tc-conflict">首次冲突</small>}
            </article>;
          })}</div>
          <div className="tc-actions tc-steps">
            <button type="button" disabled={paused||!report} onClick={()=>move(1)}>从头回放</button>
            <button type="button" disabled={paused||!report||cursor<=0} onClick={()=>move(cursor-1)}>上一拍</button>
            <button type="button" disabled={paused||!report||cursor>=log.readings.length} onClick={()=>move(cursor+1)}>下一拍</button>
          </div>
          <p className="tc-explain" data-cursor={cursor}>{current?"第 "+cursor+" 拍 · "+explanations:"回放从开机状态开始。用「下一拍」比较相邻读数。"}</p>
        </section>
        {checked&&test&&<section className="tc-box"><h4>03 / 核对结果</h4>
          <ol className="tc-audit">{test.reports.map((r,i)=><li key={i} data-audit-log={i+1} data-ok={r.pass} data-first={r.miss+1} data-last={r.ticks.at(-1)?.state}>
            <b>第 {i+1} 卷：{r.pass?"符合记录":"不符合记录"}</b>
            <span>{r.pass?"所有记下的拍数都一致。":"第 "+(r.miss+1)+" 拍：应 "+textState(test.rule,test.logs[i].required[r.miss])+"，实际 "+word(test.rule,r.ticks[r.miss].state)+"。"}</span>
          </li>)}</ol>
          {b.id===2&&<p>第 5、7 拍都是 6.0。第 6 拍到 7.0 时提示已隐藏；回到 6.0 没碰到显示线，所以没有再显示。</p>}
          {b.id===12&&<p>四块板每卷的最后一拍都一样。要分辨它们，得看完整的记录。</p>}
          {b.id===100&&test.pass&&<p>四块板的结尾都对得上。只有这块板同时解释了第 1 卷的关闭线、第 2 卷的等待拍数和第 3 卷的开启线。</p>}
        </section>}
      </div>
    </section>
  </div>;
}
