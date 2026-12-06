// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import {Camera,LockKeyhole,UnlockKeyhole,BatteryMedium} from "lucide-react";
import type {GameProps} from "../lib/types";
import {deskLabels,evidence,grade,isValidRoute,photoBoards,queryReadiness,statusLabels,type Action,type Desk,type Receipt,type World} from "./photoBookingLevels";
import "./photoBookingDesk.css";

const saveKey="playgarden.photo-booking-desk.v1";
const actions:Record<Action,string>={commit:"确认预约",abort:"取消预约",wait:"保持准备"};
const resources=["名额库","相机库","三脚架库"];
const intro="先比对预约号，再决定是否需要查询。";

function ReceiptRow({row,tx,indexes}:{row:Receipt;tx:number;indexes:Desk[]}){
  const applies=row.tx===tx&&row.kind==="decision";
  return <li className="pb-receipt" data-tx={row.tx} data-kind={row.kind} data-proof={applies} data-source={row.source??"inbox"}>
    <div><b>T{row.tx}</b><small>{row.source&&row.source in deskLabels?deskLabels[row.source as Desk]:row.source??"协调台来信"}</small></div>
    <div><strong>{row.kind==="yes"?"同意票（YES）":statusLabels[row.result]}</strong><small>{
      row.tx!==tx?"旧单，不适用":applies?"正式决定 · 可办理":row.kind==="yes"?"只表示愿意准备":row.result==="rejected"?"不是协调台的全局中止":"只有准备回执"
    }</small>{indexes.map(id=><small className="pb-index" key={id} data-index-for={id}>附：{deskLabels[id]}查询索引</small>)}</div>
  </li>;
}
function WorldCard({world,name}:{world:World;name:string}){
  return <article className="pb-world" data-world={world.outcome}>
    <small>{name}</small><h5>协调台记录：{statusLabels[world.outcome]}</h5>
    {world.states.map((s,i)=><div key={i}><span>{resources[i]}</span><b>{statusLabels[s]}</b></div>)}
  </article>;
}
export default function PhotoBookingDesk(p:GameProps){
  return <DeskRound key={p.level+":"+p.resetToken} {...p}/>;
}
function DeskRound({level,paused,freshStart,hintToken,undoToken,onComplete,onStatus}:GameProps){
  const board=photoBoards[level]??photoBoards[0];
  const key=saveKey+".round."+level;
  const [route,setRoute]=useState<Desk[]>(()=>{
    if(!freshStart)try{
      const saved=JSON.parse(localStorage.getItem(key)??"null");
      if(isValidRoute(board,saved))return saved;
    }catch{/* Storage is optional. */}
    return [];
  });
  const [result,setResult]=useState<"pending"|"pass"|"fail">("pending");
  const [action,setAction]=useState<Action|null>(null);
  const [note,setNote]=useState("");
  const seen=useRef({hintToken,undoToken});
  const cb=useRef({onComplete,onStatus});cb.current={onComplete,onStatus};
  const {observations,cost,proof}=evidence(board,route);
  const left=board.cap-cost, locked=paused||result==="pass";
  const seat=result==="pass"&&action!=="wait"?action==="commit"?"已确认":"已释放":"保留占位";
  const reveal=result!=="pending"&&board.alternate;
  function say(s:string){setNote(s);cb.current.onStatus(s);}
  function query(id:Desk){
    const p=board.probes.find(p=>p.id===id);
    if(locked||!p||queryReadiness(route,p,left)!=="available")return;
    setRoute([...route,id]);setResult("pending");setAction(null);say(deskLabels[id]+"已回信。核对预约号和回执类型。");
  }
  function undo(){
    if(locked||!route.length)return;
    setRoute(route.slice(0,-1));setAction(null);setResult("pending");say("已撤销最近的查询，可以换路线。");
  }
  function decide(a:Action){
    if(locked)return;
    const g=grade(board,route,a);
    setAction(a);setResult(g.pass?"pass":"fail");say(g.message);
    if(g.pass)cb.current.onComplete();
  }
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(result==="pass"?[]:route));}catch{/* Optional storage. */}},[key,route,result]);
  useEffect(()=>{cb.current.onStatus(intro);},[]);
  useEffect(()=>{
    if(seen.current.hintToken!==hintToken){seen.current.hintToken=hintToken;if(!locked)say(board.hint);}
    if(seen.current.undoToken!==undoToken){seen.current.undoToken=undoToken;undo();}
  });
  const indexesFor = (row:Receipt) => row.kind!=="yes"&&row.source&&route.includes(row.source)?
    board.probes.filter(p=>p.requires===row.source).map(p=>p.id):[];
  return <div className="puzzle-layout photo-booking-desk" data-level={board.id} data-result={result} data-cost={cost} data-seat={seat}>
    <section className="pb-panel" aria-label="摄影社预约工作区">
      <header className="pb-header"><div><small>校园暗房 / T{board.tx}</small><h3>{board.title}</h3></div><Camera aria-hidden="true" size={30}/></header>
      <div className="pb-body">
        <p className="pb-lead">你在名额库。同一笔预约的座位和器材要一起成单。能在预算内查到正式决定就办理，查不到就保留占位。用电越少越好。</p>
        <div className="pb-counters">
          <div className="pb-seat"><small>{seat==="已释放"?<UnlockKeyhole size={15}/>:<LockKeyhole size={15}/>} 名额库 · T{board.tx}</small><b>{seat}</b><span>{seat==="保留占位"?"本地已准备 · 座位暂不让给下一位":seat==="已确认"?"已按正式回执成单":"已按正式回执取消"}</span></div>
          <div className="pb-charge"><small><BatteryMedium size={17}/> 查询电量</small><b><span data-left>{left}</span> / {board.cap}</b><span>本轮已用 {cost}</span></div>
        </div>
        <section className="pb-box"><h4>01 / 本单收件夹</h4>
          {observations.length?<ul className="pb-list" aria-label="收到的回执">{observations.map((r,i)=><ReceiptRow key={i} row={r} tx={board.tx} indexes={indexesFor(r)}/>)}</ul>:
            <p className="pb-empty">没有来信。柜台手里只有自己的准备回执。</p>}
          <p className="pb-proof" data-proof-ready={!!proof}>{proof?"已收到本单的正式决定。":"还没有本单的正式决定。"}</p>
        </section>
        {board.probes.length>0&&<section className="pb-box"><h4>02 / 拨号查询</h4>
          {board.probes.some(p=>p.requires)&&<p className="pb-lookup">查询索引只告诉你去哪儿找，不是正式决定。</p>}
          <div className="pb-probes">{board.probes.map(p=>{
            const availability=queryReadiness(route,p,left);
            const detail=availability==="done"?"已查":availability==="insufficient"?"电量不足":
              availability==="needs-index"&&p.requires?"先查"+deskLabels[p.requires]+"取索引":"";
            return <button type="button" data-desk={p.id} data-query-state={availability} key={p.id} disabled={locked||availability!=="available"} onClick={()=>query(p.id)}>
              <b>{deskLabels[p.id]}</b><small>{p.cost} 格</small>{detail&&<small>{detail}</small>}
            </button>;
          })}</div>
          <button type="button" className="pb-undo" disabled={locked||!route.length} onClick={undo}>撤销最近查询</button>
        </section>}
        <section className="pb-box"><h4>{board.probes.length?"03":"02"} / 办理</h4>
          <div className="pb-actions">{(["commit","abort","wait"] as const).map(a=><button type="button" key={a} data-action={a} aria-pressed={action===a} disabled={locked} onClick={()=>decide(a)}>{actions[a]}</button>)}</div>
          <p role="status" className="pb-result">{note||(route.length?"已恢复之前查到的回执。":intro)}</p>
        </section>
        {!!reveal&&<section className="pb-box pb-compare" aria-label="两条故障回放">
          <h4>故障回放 / 两条历史</h4>
          <p>故障发生时，名额库面对同一张准备回执。本关能拿到的证据区分不了这两条历史。</p>
          <div className="pb-worlds"><WorldCard world={board} name="历史 A"/><WorldCard world={reveal} name="历史 B"/></div>
          <p>{board.compareNote??(board.id===3?"一边已经提交到相机库，另一边的相机库拒绝了。名额库两次都没收到决定。":board.id===4?"两边都准备过，也可能在协调台收到全部票之前超时。准备回执不是最终决定。":"两个器材库都只知道自己准备过。早一张单的成功回执不能替本单作决定。")}</p>
        </section>}
      </div>
    </section>
  </div>;
}
