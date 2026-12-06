// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import {Ticket} from "lucide-react";
import type {GameProps} from "../lib/types";
import {stallBoards} from "./fenwickLedgerBoards";
import {inspectPlan,span} from "./fenwickLedgerRules";
import "./fenwickStallLedger.css";

const save="playgarden.fenwick-stall-ledger.v1";
const label=(i:number)=>"方案 "+String.fromCharCode(65+i);
const idsText=(ids:number[])=>ids.length?ids.map(i=>i+" 格").join("、"):"无";
const intro="选一张方案，核对它怎么写账、取数或找票。";
const number=(n:number|null)=>n===null?"无效":n;
export default function FenwickStallLedger(p:GameProps){
  return <Round key={p.level+":"+p.resetToken} {...p}/>;
}
function Round({level,paused,freshStart,hintToken,undoToken,onComplete,onStatus}:GameProps){
  const board=stallBoards[level]??stallBoards[0];
  const key=save+".round."+board.id;
  const [selected,setSelected]=useState<number|null>(()=>{
    if(!freshStart)try{const stored=localStorage.getItem(key);if(stored!==null&&/^[0-3]$/.test(stored))return +stored;}catch{/* optional */}
    return null;
  });
  const [checked,setChecked]=useState(false),[note,setNote]=useState("");
  const seen=useRef({hintToken,undoToken});
  const cb=useRef({onComplete,onStatus});cb.current={onComplete,onStatus};
  const {edits=[],range,prefix,ticket}=board.goal;
  const plan=selected===null?null:board.cards[selected];
  const audit=plan&&inspectPlan(board,plan), pass=!!(audit?.pass&&checked), locked=pass||paused;
  const end=range?.[1]??prefix??0, before=range?range[0]-1:0;
  const say=(s:string)=>{setNote(s);cb.current.onStatus(s);};
  function choose(i:number|null){
    if(locked)return;
    setSelected(i);setChecked(false);
    say(i===null?"已撤销选择。":label(i)+"已选，可以提交审计。");
  }
  function submit(){
    if(!audit||locked)return;
    setChecked(true);
    say(audit.pass?"审计通过。所有要求都满足。":"审计未通过。对照标出的项目，可以再换一张方案。");
    if(audit.pass)cb.current.onComplete();
  }
  useEffect(()=>{cb.current.onStatus(intro);},[]);
  useEffect(()=>{try{if(selected===null||pass)localStorage.removeItem(key);else localStorage.setItem(key,String(selected));}catch{/* optional */}},[key,selected,pass]);
  useEffect(()=>{
    if(hintToken!==seen.current.hintToken){seen.current.hintToken=hintToken;if(!locked)say(board.hint);}
    if(undoToken!==seen.current.undoToken){seen.current.undoToken=undoToken;choose(null);}
  });
  function coverage(label:string,counts:number[],upto:number){
    return <div className="fl-coverage"><h5>{label}</h5><div className="fl-stalls">{counts.map((count,i)=>{
      const target=i<upto;
      const status=count>1?"重复":target?count===0?"漏算":"正确":count?"多算":"不计";
      return <div key={i} data-cover-stall={i+1} data-cover={status}><b>{i+1}</b><small>{status}</small></div>;
    })}</div></div>;
  }
  return <div className="puzzle-layout fenwick-ledger" data-level={board.id} data-result={pass?"pass":checked?"fail":"pending"}>
    <section className="fl-paper" aria-label="校园摊位审计台">
      <header className="fl-head"><div><small>校园市集 / 票务核对</small><h3>{board.title}</h3></div><Ticket size={30} aria-hidden="true"/></header>
      <div className="fl-body">
        <p className="fl-goal">同一笔票不要多算，也不要漏算。找出符合所有要求的方案。</p>
        <ul className="fl-tasks">
          {edits.map(({stall,delta},i)=><li key={i}>{stall} 号摊{delta>0?"补进":"撤回"} {Math.abs(delta)} 张票，只改包含它的账本格。</li>)}
          {range?<li>算第 {range[0]}–{range[1]} 摊的票数：到第 {end} 摊的收据，减去到第 {before} 摊的收据。</li>:prefix?<li>核对前 {prefix} 摊的收据。每摊必须恰好算一次。</li>:null}
          {ticket!==undefined&&<li>找出 {ticket} 号票归哪一摊。票号从 0 开始。</li>}
        </ul>
        <section className="fl-box"><h4>01 / 开场账本</h4>
          <div className="fl-stalls" aria-label="各摊初始票数">{board.values.map((votes,i)=><div key={i}><small>{i+1} 摊</small><b>{votes}</b></div>)}</div>
          <details open={board.id<=3?true:undefined}><summary>每个账本格管哪几摊</summary>
            <div className="fl-blocks">{board.values.map((_,i)=>{const id=i+1,[from,to]=span(id);
              return <span key={id}><b>{id} 格</b><small>{from===to?from:from+"–"+to} 摊</small></span>;
            })}</div>
            {board.id>3&&<p>每格的右端就是自己的编号。查总和往左取相邻的块；改票只更新覆盖该摊的格。</p>}
          </details>
        </section>
        <section className="fl-box"><h4>02 / 选方案</h4>
          <div className="fl-plans">{board.cards.map((card,i)=><button key={i} type="button" data-card={i+1} aria-pressed={selected===i} disabled={locked} onClick={()=>choose(i)}>
            <b>{label(i)}</b>
            {card.writes.map((ids,j)=><small key={j}>写{card.writes.length>1?j+1:""}：{idsText(ids)}</small>)}
            {!!end&&<small>取：{idsText(card.read)}</small>}
            {!!before&&<small>减：{idsText(card.subtract)}</small>}
            {card.stall!==null&&<small>票归：第 {card.stall} 摊</small>}
          </button>)}</div>
          <div className="fl-actions"><button type="button" onClick={submit} disabled={locked||selected===null}>提交审计</button>
            <button type="button" onClick={()=>choose(null)} disabled={locked||selected===null}>撤销选择</button></div>
          <p role="status" className="fl-status">{note||(selected!==null?"已恢复上次选的方案。":intro)}</p>
        </section>
        {audit&&<section className="fl-box fl-audit" aria-label="审计面板"><h4>03 / {checked?"审计报告":"收据预览"}</h4>
          {!!end&&<p className="fl-total" data-total={number(audit.total)}>{range?<>{number(audit.positive)} − {number(audit.negative)} ＝ </>:"方案报数："}<strong>{number(audit.total)}</strong> 票</p>}
          {!checked&&!end&&<p>提交后对照每次改票和票号归属。</p>}
          {checked&&<>
            {audit.writeChecks.map((change,i)=><p key={i} data-audit={change.ok?"ok":"bad"} data-write={i+1}>第 {i+1} 次改票：{change.ok?"正确":[change.missing.length?"漏写 "+idsText(change.missing):"",change.extra.length?"多写 "+change.extra.map(id=>id>board.values.length?id+" 格（越界）":id+" 格").join("、"):""].filter(Boolean).join("；")}</p>)}
            {board.id>12&&audit.writeTrace.length>0&&<details className="fl-write-trace">
              <summary>回放每次写账</summary>
              <p>从开场账本开始，按顺序看两次改票。只看最终数会漏掉中间的错误。</p>
              <ul>{audit.writeTrace.map(({id,actual,expected,mismatch})=><li key={id} data-write-cell={id} data-mismatch={mismatch}>
                <b>第 {id} 格</b><span data-actual>方案：{actual.join(" → ")}</span><span data-expected>应为：{expected.join(" → ")}</span>
              </li>)}</ul>
            </details>}
            {!!end&&<><p data-audit={audit.readOk?"ok":"bad"} data-read>右收据：{audit.readOk?"覆盖正确":"覆盖有误"}</p>{coverage("右收据 / 到第 "+end+" 摊",audit.right,end)}</>}
            {!!before&&<><p data-audit={audit.subtractOk?"ok":"bad"} data-subtract>左收据：{audit.subtractOk?"覆盖正确":"覆盖有误"}</p>{coverage("左收据 / 到第 "+before+" 摊",audit.left,before)}</>}
            {ticket!==undefined&&<><p data-audit={audit.ticketOk?"ok":"bad"} data-ticket>{audit.writesOk?"票号 "+ticket+" 归第 "+audit.resolved+" 摊。"+(audit.ticketOk?"归属正确。":"方案选错摊。"):"写账未通过，不能用这份账本核对票号。"}</p>
              {audit.writesOk&&<details><summary>看票号区间和跳过的账本格</summary>
                <p>区间含左端、不含右端。零票摊位的区间是空的。</p>
                <div className="fl-blocks">{audit.spans.map(({stall,lo,hi})=><span key={stall} data-ticket-stall={stall}><b>{stall} 摊</b><small>[{lo}, {hi}){lo===hi?" 空":""}</small></span>)}</div>
                <ol>{audit.visits.map(({id,through,skip})=><li key={id}>{id} 格：累计 {through}，{skip?"还没超过票号，跳过这段":"超过票号，缩小范围"}</li>)}</ol>
              </details>}
            </>}
          </>}
        </section>}
      </div>
    </section>
  </div>;
}
