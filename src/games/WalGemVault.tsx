// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import {Gem} from "lucide-react";
import type {GameProps} from "../lib/types";
import {actionName,balances,boards,hints,ledgerFor,methods,recover,run,sameDisk,split,timingChecks,violationsLabel,type Disk} from "./walGemVaultLevels";
import "./walGemVault.css";

const store="playgarden.wal-gem-vault.v1";
type View="main" | "compare" | "restart";
type Draft={card:number; main:number; compare:number; restart:number; cut:number; view:View};
const start=(card=0):Draft=>({card,main:0,compare:0,restart:0,cut:-1,view:"main"});
const short=(n:number)=>n ? "#"+n : "无";
const read=(key:string):Draft=>{
  try {
    const s=JSON.parse(localStorage.getItem(key)??"null") as Draft|null;
    if(s&&[s.card,s.main,s.compare,s.restart,s.cut].every(Number.isInteger)&&s.card>=0&&s.card<4&&
      s.main>=0&&s.compare>=0&&s.restart>=0&&s.cut>=-1&&["main","compare","restart"].includes(s.view))return s;
  } catch { /* Available without storage. */ }
  return start();
};
export default function WalGemVault(props:GameProps) {
  return <Vault key={props.level+":"+props.resetToken} {...props}/>;
}
function Vault({level,paused,freshStart,hintToken,undoToken,onComplete,onStatus}:GameProps){
  const b=boards[level]??boards[0], timing=b.mode==="timing";
  const key=store+".round."+level;
  const [d,set]=useState<Draft>(()=>freshStart?start():read(key));
  const [state,setState]=useState<"pending"|"pass"|"fail">("pending");
  const [notice,setNotice]=useState("");
  const cb=useRef({onStatus,onComplete});cb.current={onStatus,onComplete};
  const seen=useRef({hintToken,undoToken});
  const ledger=ledgerFor(b), {log}=ledger;
  const setup=run(b.setup,ledger).at(-1)!;
  const suffix=timing?split(b.cards[d.card]):[];
  const uncut=timing?run(b.setup+" "+b.cards[d.card],ledger).slice(-suffix.length-1):[];
  const method=timing?"history":b.cards[d.card];
  const normal=recover(setup.disk,setup.prefix,method,ledger);
  const alternate=b.mode==="recovery"&&b.compare?run(b.compare.setup,ledger).at(-1):undefined;
  const earlier=alternate?recover(alternate.disk,alternate.prefix,method,ledger):undefined;
  const actualView=d.view==="restart"&&d.cut>=0?"restart":d.view==="compare"&&alternate?"compare":"main";
  const snapshot=timing?(uncut[Math.min(actualView==="restart"?d.cut:d.main,suffix.length)]??setup):actualView==="compare"?(alternate??setup):setup;
  const crashDisk=timing?snapshot.disk:(normal.trace[d.cut-1]?.disk??setup.disk);
  const again=recover(crashDisk,snapshot.prefix,method,ledger);
  const trace=actualView==="restart"?again.trace:actualView==="compare"?earlier?.trace??[]:normal.trace;
  const timingMain=timing&&actualView==="main";
  const length=timingMain?suffix.length:trace.length;
  const through=Math.min(d[actualView],length);
  const row=timingMain?undefined:trace[through-1];
  const shownDisk=row?.disk??(actualView==="restart"?crashDisk:snapshot.disk);
  const locked=paused||state==="pass", atEnd=through===length;
  const checks=timing?timingChecks(uncut.at(-1)??setup,b.goal,ledger):[
    {label:"正常恢复余额",want:balances(b.target),got:balances(normal.end),pass:sameDisk(normal.end,b.target)},
    ...(b.mid?[{label:"第 "+b.mid.at+" 步再次断电",want:balances(b.mid.disk),
      got:d.cut<0?"尚未再次断电":"第 "+d.cut+" 步，"+balances(crashDisk),
      pass:d.cut===b.mid.at&&sameDisk(crashDisk,b.mid.disk)}]:[]),
    ...(b.restart?[{label:"再次恢复后的余额",want:balances(b.target),
      got:d.cut>=0&&d.restart>=again.trace.length?balances(again.end):"未完成第二次恢复",
      pass:d.cut>=0&&d.restart>=again.trace.length&&sameDisk(again.end,b.target)}]:[]),
    ...(b.compare&&earlier?[
      {label:"对照机恢复余额",want:balances(b.compare.target),
        got:d.compare>=earlier.trace.length?balances(earlier.end):"未完成对照回放",
        pass:d.compare>=earlier.trace.length&&sameDisk(earlier.end,b.compare.target)},
      {label:"对照机恢复写页次数",want:String(b.compare.stepCount),
        got:d.compare>=earlier.trace.length?String(earlier.trace.length):"未完成对照回放",
        pass:d.compare>=earlier.trace.length&&earlier.trace.length===b.compare.stepCount},
    ]:[]),
  ];
  const beginDisk=actualView==="compare"?alternate?.disk??setup.disk:actualView==="restart"?crashDisk:setup.disk;
  function say(s:string){setNotice(s);cb.current.onStatus(s);}
  function choose(card:number){
    if(locked||card===d.card)return;
    set(start(card));setState("pending");say("已选第 "+(card+1)+" 张卡，从起点开始。");
  }
  function move(step:number){
    if(locked)return;
    const x=Math.max(0,Math.min(step,length));
    set({...d,[actualView]:x});setState("pending");
    if(timingMain) {
      const snap=uncut[x], before=uncut[x-1];
      const last=snap?.violations.at(-1);
      say(x===0?"回到方案起点。":actionName(snap.token)+(last&&snap.violations.length>(before?.violations.length??0)?"。"+violationsLabel[last]+"。":"。"));
    } else {
      const rec=trace[x-1];
      say(rec?"已按日志 #"+rec.record+" 写入 "+rec.page+" 页。":"恢复回到起点。");
    }
  }
  function cut(){
    if(locked||actualView!=="main")return;
    set({...d,cut:through,restart:0,view:"restart"});
    setState("pending");
    say(timing?"断电了。只有已落稳的日志还能用于恢复。":"恢复中再次断电。从当前的盘面和同一份落稳日志重启。");
  }
  function validate(){
    if(locked||d.main<(timing?suffix.length:normal.trace.length))return;
    if(checks.every(x=>x.pass)){
      setState("pass");say("工单通过，所有验收项都符合。");cb.current.onComplete();
    }else{setState("fail");say("工单未通过，对照下面的实际读数。");}
  }
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(state==="pass"?start(d.card):d));}catch{/* Optional storage. */}},[key,d,state]);
  useEffect(()=>{cb.current.onStatus("选择方案，把断电时刻拨到你想检查的位置。");},[]);
  useEffect(()=>{
    if(seen.current.hintToken!==hintToken){seen.current.hintToken=hintToken;if(!locked)say(b.hint??hints[level]??hints[0]);}
    if(seen.current.undoToken!==undoToken){seen.current.undoToken=undoToken;if(!locked&&through>0)move(through-1);}
  });
  const action=row?(row.method==="redo"?"重做":row.method==="undo"?"撤销":row.method==="deltaRedo"?"再加变动量":"再减变动量")+" #"+row.record+"："+
    row.page+" "+row.previousValue+" → "+row.disk[row.page]:timingMain?(through?actionName(snapshot.token):"方案起点"):"恢复起点";
  return <div className="puzzle-layout wal-gem-vault" data-level={b.id} data-result={state} data-step={through} data-view={actualView} data-prefix={snapshot.prefix} data-card={d.card+1}>
    <section className="wg-panel" aria-label="仓库工作区">
      <header className="wg-head"><div><small>夜班仓库 / 工单 {String(b.id).padStart(2,"0")}</small><h3>{b.title}</h3></div><Gem aria-hidden="true" size={30}/></header>
      <div className="wg-body">
        <p className="wg-lead">{timing?"选一张操作卡。逐步执行，在任意一步模拟断电，看看已经报成功的账能不能找回来。":
          alternate?"两台机器的盘面相同。用同一种恢复规则核对两份日志，再检查对照机写了几次页。":
          b.mid?"选恢复规则，按工单要求在指定步骤再次断电，再从当时的盘面恢复。":"选一张恢复卡。保住已提交的修改，撤掉没提交的修改。"}</p>
        <section className="wg-box"><h4>01 / {timing?"选保存顺序":"选恢复规则"}</h4>
          <div className="wg-choices" role="group" aria-label="工作卡" onKeyDown={e=>{
            if(locked||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
            e.preventDefault();const next=(d.card+(e.key==="ArrowLeft"||e.key==="ArrowUp"?3:1))%4;choose(next);e.currentTarget.querySelectorAll("button")[next]?.focus();
          }}>
            {b.cards.map((c,i)=><button type="button" key={i} data-card-option={i+1} aria-pressed={d.card===i} disabled={locked} onClick={()=>choose(i)}>
              <span>{i+1}</span>{timing?(split(c).map(actionName).join(" → ")||"不做新操作"):methods[c as keyof typeof methods]}
            </button>)}
          </div>
        </section>
        <section className="wg-box"><h4>02 / {actualView==="compare"?"对照机":actualView==="restart"?"断电后重启":timing?"操作现场":"恢复现场"}</h4>
          {alternate&&<div className="wg-tabs">
            <button type="button" disabled={paused} aria-pressed={actualView==="main"} onClick={()=>set({...d,view:"main"})}>主机</button>
            <button type="button" disabled={paused} aria-pressed={actualView==="compare"} onClick={()=>set({...d,view:"compare"})}>对照机</button>
          </div>}
          <div className="wg-disks" aria-label="当前盘面">
            {(["A","B"] as const).map(p=><div key={p}><span>{p} 仓库 · 盘上页</span><b data-disk={p}>{shownDisk[p]}</b><small>宝石</small></div>)}
          </div>
          {!timingMain&&<p className="wg-subtle">本轮起始盘面：{balances(beginDisk)}</p>}
          <div className="wg-receipt">断电前的成功回执：<b data-receipts>{snapshot.ack.map(n=>"T"+n).join(" / ")||"无"}</b></div>
          <p className="wg-time"><strong>第 {through} / {length} 步</strong><span>{action}</span></p>
          {timingMain&&snapshot.violations.length>0&&<p className="wg-warning">{violationsLabel[snapshot.violations.at(-1)!]}。即使后来补做也不能算安全。</p>}
          <div className="wg-move">
            <button type="button" disabled={locked||through===0} onClick={()=>move(through-1)}>上一步</button>
            <button type="button" disabled={locked||atEnd} onClick={()=>move(through+1)}>下一步</button>
            <button type="button" disabled={locked||atEnd} onClick={()=>move(length)}>跑到末尾</button>
          </div>
          {actualView==="restart"?<button type="button" disabled={paused} onClick={()=>set({...d,view:"main"})}>返回断电前</button>:
            actualView==="main"&&(timing||b.mid)?<button type="button" className="wg-cut" disabled={locked} onClick={cut}>{timing?"此刻断电":"此刻再次断电"}</button>:null}
        </section>
        <section className="wg-box"><h4>03 / 日志柜</h4>
          <p className="wg-subtle">已落稳：<b data-durable>{short(snapshot.prefix)}</b>；断电会丢掉未落稳的记录。</p>
          {snapshot.issued===0&&<p>还没有日志。</p>}
          <ol className="wg-log">{log.slice(0,snapshot.issued).map((r,i)=><li key={i} data-log={i+1} data-log-state={i<snapshot.prefix?"durable":"volatile"}>
            <span>#{i+1}</span><b>{r.page?"T"+r.tx+" · "+r.page+" "+r.old+" → "+r.next:"T"+r.tx+" · 提交"}</b>
            <small>{i<snapshot.prefix?"已落稳":actualView==="restart"||!timing?"未落稳 · 断电丢失":"未落稳"}</small>
          </li>)}</ol>
        </section>
        <section className="wg-box"><h4>04 / 验收单</h4>
          <ul className="wg-goals">{checks.map((c,i)=><li key={i} data-goal={i+1} data-outcome={state==="pending"?"pending":c.pass?"pass":"fail"}>
            <div><b>{c.label}</b><small>要求：{c.want}</small></div>
            <strong>{state==="pending"?"待验收":(c.pass?"✓ ":"× ")+c.got}</strong>
          </li>)}</ul>
          <button type="button" className="wg-submit" disabled={locked||d.main<(timing?suffix.length:normal.trace.length)} onClick={validate}>验收工单</button>
          <p className="wg-notice" role="status">{notice||"先跑完主机的方案，再验收。"}</p>
        </section>
      </div>
    </section>
  </div>;
}
