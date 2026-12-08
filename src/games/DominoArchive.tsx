// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent} from "react";
import type {GameProps} from "../lib/types";
import boards from "./dominoArchiveLevels.json";
import "./dominoArchive.css";

type Edge = [number,number];
const intro="把两个相邻数字拼成一块牌。每种点数组合只用一次，包括对子。";
const pair=(a:string,b:string)=>a<=b?a+"·"+b:b+"·"+a;
const adj=(w:number,a:number,b:number)=>Math.abs(Math.floor(a/w)-Math.floor(b/w))+Math.abs(a%w-b%w)===1;
const key=(e:Edge)=>e[0]+":"+e[1];
const loc=(w:number,a:number)=>"第 "+(Math.floor(a/w)+1)+" 行第 "+(a%w+1)+" 列";
const types=(n:number)=>Array.from({length:n+1},(_,a)=>Array.from({length:n+1-a},(_,b)=>a+"·"+(a+b))).flat();

export default function DominoArchive(props:GameProps){
  return <Round key={props.level+":"+props.resetToken} {...props}/>;
}

function readDraft(storageKey:string,w:number,size:number):Edge[]{
  try{
    const raw:unknown=JSON.parse(localStorage.getItem(storageKey)??"[]");
    if(!Array.isArray(raw)||raw.length>size/2)return [];
    const taken=new Set<number>();
    const saved:Edge[]=[];
    for(const entry of raw){
      if(!Array.isArray(entry)||entry.length!==2)return [];
      const [a,b]=entry;
      if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=size||a>=b||
        !adj(w,a,b)||taken.has(a)||taken.has(b))return [];
      taken.add(a);taken.add(b);saved.push([a,b]);
    }
    return saved;
  }catch{return [];}
}

function Round({level,paused,freshStart,hintToken,undoToken,onComplete,onStatus}:GameProps){
  const b=boards[level]??boards[0], {w,grid}=b;
  const storageKey="playgarden.domino-archive.v1.round."+level;
  const [moves,setMoves]=useState<Edge[]>(()=>freshStart?[]:readDraft(storageKey,w,grid.length));
  const [past,setPast]=useState<Edge[][]>([]);
  const [start,setStart]=useState<number|null>(null);
  const [focused,setFocused]=useState(0);
  const [clue,setClue]=useState<Edge|null>(null);
  const [note,setNote]=useState(intro);
  const [won,setWon]=useState(false);
  const didWin=useRef(false);
  const locked=paused||won;
  const nodes=useRef<(HTMLButtonElement|null)[]>([]);
  const callbacks=useRef({onStatus,onComplete});
  callbacks.current={onStatus,onComplete};
  const seen=useRef({hintToken,undoToken});
  const marks=new Map<number,Edge>();
  const tally=new Map<string,number>();
  for(const e of moves){
    marks.set(e[0],e);marks.set(e[1],e);
    const tag=pair(grid[e[0]],grid[e[1]]);
    tally.set(tag,(tally.get(tag)??0)+1);
  }
  const all=types(b.h-1);
  const repeat=all.filter(t=>(tally.get(t)??0)>1);
  const missing=all.filter(t=>!tally.has(t));
  function report(s:string){setNote(s);callbacks.current.onStatus(s);}
  useEffect(()=>{callbacks.current.onStatus(intro)},[]);
  useEffect(()=>{
    try{
      if(won||!moves.length)localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey,JSON.stringify(moves));
    }catch{/* The game remains playable without browser storage. */}
  },[moves,storageKey,won]);
  useEffect(()=>{
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!locked){
        if(repeat.length){setClue(null);report("先看重复的 "+repeat[0]+"：同一对数字只能使用一次。");}
        else{
          const answer=b.solution as Edge[];
          const rights=new Set(answer.map(key)), chosen=new Set(moves.map(key));
          const mismatch=moves.find(e=>!rights.has(key(e)));
          if(mismatch){setClue(mismatch);report("核对高亮的这一块：它的两格分开后，余下的骨牌才有机会铺齐。");}
          else{
            const next=answer.find(e=>!chosen.has(key(e)))??null;
            setClue(next);
            report(next?"试找 "+pair(grid[next[0]],grid[next[1]])+"；高亮的是这一关唯一解里对应的两格。":"现在可以检查整盘。");
          }
        }
      }
    }
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!locked&&past.length){
        setMoves(past[past.length-1]);setPast(past.slice(0,-1));setStart(null);setClue(null);report("撤销上一次操作。");
      }
    }
  });
  function place(next:Edge[],message:string){
    setPast([...past.slice(-79),moves]);setMoves(next);setStart(null);setClue(null);report(message);
  }
  function pick(i:number){
    if(locked)return;
    setFocused(i);
    const placed=marks.get(i);
    if(placed){place(moves.filter(e=>e!==placed),"已取下这块牌。");return;}
    if(start===i){setStart(null);report("已取消选择。");return;}
    if(start===null||!adj(w,start,i)){setStart(i);setClue(null);report("已选 "+loc(w,i)+"；再选一格相邻数字。");return;}
    const e:Edge=[Math.min(start,i),Math.max(start,i)];
    const tag=pair(grid[e[0]],grid[e[1]]);
    place([...moves,e],tally.has(tag)?tag+" 已有一块。你可以继续试，也可以取下其中一块。":"已拼好 "+tag+"。");
  }
  function arrow(e:KeyboardEvent<HTMLButtonElement>,i:number){
    if(e.altKey||e.ctrlKey||e.metaKey||locked)return;
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
    e.preventDefault();
    const j=e.key==="ArrowLeft"?(i%w?i-1:i):e.key==="ArrowRight"?(i%w!==w-1?i+1:i):e.key==="ArrowUp"?Math.max(i-w,i%w):i+w<grid.length?i+w:i;
    setFocused(j);nodes.current[j]?.focus();
  }
  function check(){
    if(locked||didWin.current)return;
    if(marks.size!==grid.length){report("还有 "+(grid.length-marks.size)+" 格没铺。");return;}
    if(repeat.length||missing.length){report("格子都铺满了，但 "+repeat.join("、")+" 重复，还缺 "+missing.join("、")+"。");return;}
    didWin.current=true;setWon(true);report("柜台核对通过！每种骨牌恰好用了一块。");callbacks.current.onComplete();
  }
  return <section className="da" data-board={level+1} data-placed={moves.length} data-won={won}>
    <div className="da-title"><div><small>失物档案 / 骨牌</small><h2>谁和谁是一块？</h2></div><span>{w} × {b.h} 盘面</span></div>
    <p className="da-intro">数字是散落的半块骨牌。点相邻的两个数字拼成一块，直到铺满；同一对数字只能用一次。点已拼好的牌可以取下。</p>
    {level===0&&<p className="da-first">从只在盘上挨着出现一次的组合找起。</p>}
    <p className="da-count"><b>{moves.length} / {grid.length/2}</b> 块已铺<strong>{repeat.length?"有重复":"暂无重复"}</strong></p>
    <div className="da-board" role="group" aria-label="数字盘面。方向键移动，回车或空格选择。" style={{"--cols":w} as CSSProperties}>
      {[...grid].map((n,i)=>{
        const e=marks.get(i), neighbor=e?.find(p=>p!==i);
        const dir=neighbor===i+1?"r":neighbor===i-1?"l":neighbor===i+w?"b":neighbor===i-w?"t":"";
        const dupe=e?repeat.includes(pair(grid[e[0]],grid[e[1]])):false;
        return <button key={i} aria-label={loc(w,i)+"： "+n+(e?"，已配对"+(dupe?"，组合重复":""):"")}
          aria-pressed={i===start||!!e} tabIndex={i===focused?0:-1} disabled={locked}
          data-cell={i} data-join={dir} data-clue={clue?.includes(i)} data-active={i===start} data-repeat={dupe}
          ref={node=>{nodes.current[i]=node}}
          onFocus={()=>setFocused(i)} onKeyDown={event=>arrow(event,i)} onClick={()=>pick(i)}>{n}</button>;
      })}
    </div>
    <h3 className="da-stock-title">骨牌清单 <small>每种一块</small></h3>
    <div className="da-ledger" role="group" aria-label="必备点数组合">
      {all.map(t=><span key={t} data-count={tally.get(t)??0}>{t}<small> ×{tally.get(t)??0}</small></span>)}
    </div>
    <button type="button" className="da-check" disabled={locked} onClick={check}>核对整盘</button>
    <p className="da-note">{note}</p>
  </section>;
}
