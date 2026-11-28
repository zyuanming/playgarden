// SPDX-License-Identifier: GPL-3.0-only
import {useEffect,useRef,useState} from "react";
import type {GameProps} from "../lib/types";
import {codeTreeLevels} from "./codeTreeLevels";
import {inspectCodes,layoutCodeTree,mailNames,symbols,type CodeBoard} from "./codeTreeLogic";
import "./codeTree.css";

const initial="给每个符号选一个码，再试发电报。";
const success="电报已发送，码表可以逐符号解读。";
export default function CodeTree(props:GameProps){
  return <Round key={props.level+":"+props.resetToken} {...props}/>;
}
function Round({level,paused,hintToken,undoToken,onComplete,onStatus}:GameProps){
  const board:CodeBoard=codeTreeLevels[level]??codeTreeLevels[0];
  const [history,setHistory]=useState<number[][]>([]);
  const [notice,setNotice]=useState(initial);
  const [won,setWon]=useState(false);
  const selected=history.at(-1)??board.choices.map(()=>0);
  const {codes,clashes,messages}=inspectCodes(board,selected);
  const over=messages.findIndex(x=>x.bits>x.budget);
  const conflicting=new Set(clashes.flatMap(c=>[c.short,c.long]));
  const {nodes,height}=layoutCodeTree(codes);
  const locked=paused||won;
  const live=useRef({onComplete,onStatus});
  live.current={onComplete,onStatus};
  const seen=useRef({hintToken,undoToken});
  function report(text:string){setNotice(text);live.current.onStatus(text);}
  useEffect(()=>{live.current.onStatus(initial);},[]);
  useEffect(()=>{
    if(seen.current.undoToken!==undoToken){
      seen.current.undoToken=undoToken;
      if(!locked&&history.length){setHistory(history.slice(0,-1));report("已撤销上次选码。");}
    }
    if(seen.current.hintToken!==hintToken){
      seen.current.hintToken=hintToken;
      if(!locked)report(clashes.length?"看红色终点：读到较短的码时，会以为符号已经结束。":over>=0?"先找超额电报里出现最多的符号，试试更短的码。":"码表通过预览，按发送确认。");
    }
  });
  function send(){
    if(locked)return;
    if(clashes.length){report("码表有冲突，先调整标红的符号。");return;}
    if(over>=0){report(mailNames[over]+"超出 "+(messages[over].bits-messages[over].budget)+" 位。");return;}
    setWon(true);report(success);live.current.onComplete();
  }
  function choose(i:number,k:number){
    if(locked||selected[i]===k)return;
    setHistory([...history,selected.map((x,j)=>i===j?k:x)]);
    report("码表已更新，检查码树和预算。");
  }
  return <div className="puzzle-layout code-tree" data-board={board.id} data-won={won} data-conflicts={clashes.length}>
    <section className="ct-panel" aria-label="码树工坊操作区">
      <header className="ct-hero"><div><small>二进制电报室 / {String(level+1).padStart(2,"0")}</small><h3>{board.title}</h3></div><span aria-hidden="true">0 / 1</span></header>
      <div className="ct-body">
        <section className="ct-board" aria-label="选择码表">
          <h4>01 <span>选码卡</span></h4>
          {board.choices.map((opts,i)=><div key={i} className="ct-row" data-symbol={symbols[i]} data-conflict={conflicting.has(i)}>
            <strong aria-hidden="true">{symbols[i]}</strong>
            <div role="group" aria-label={"符号 "+symbols[i]} className="ct-options">
              {opts.map((code,k)=><button key={code} type="button" aria-label={symbols[i]+" 选 "+code}
                aria-pressed={selected[i]===k} disabled={locked} onClick={()=>choose(i,k)}>{code}</button>)}
            </div>
          </div>)}
        </section>
        <section className="ct-tree" aria-label="当前二进制码树">
          <h4>02 <span>看码树</span></h4>
          <svg viewBox={"0 0 294 "+height} role="img" aria-label={codes.map((code,i)=>symbols[i]+"="+code).join("，")}>
            <title>每条路径从起点读取 0 和 1。红色终点有冲突。</title>
            {nodes.flatMap(n=>n.children.map((c,k)=>c&&<g key={c.prefix}>
              <path d={"M"+n.x+" "+n.y+" H"+(n.x+14)+" L"+(c.x-9)+" "+c.y+" H"+c.x}/>
              <text className="ct-bit" x={c.x-13} y={c.y-6}>{k}</text>
            </g>))}
            {nodes.map(n=><g key={n.prefix}>{n.end.length?<>
              <circle className="ct-terminal" data-clash={n.end.some(i=>conflicting.has(i))} cx={n.x} cy={n.y} r="6"/>
              <text className="ct-leaf" x={n.x+9} y={n.y+16}>{n.end.map(i=>symbols[i]).join("/")}</text>
            </>:<circle className="ct-joint" cx={n.x} cy={n.y} r={n.prefix?3:6}/>}</g>)}
          </svg>
          <ul className="ct-clashes" aria-label="码表检查">{clashes.length?clashes.map(c=><li key={c.short+":"+c.long}>
            {symbols[c.short]}＝{codes[c.short]} {c.equal?"与":"是"} {symbols[c.long]}＝{codes[c.long]} {c.equal?"重复":"的开头"}</li>):<li data-good="true">没有重复码，也没有互为开头的码。</li>}</ul>
        </section>
        <section className="ct-mails" aria-label="电报预算">
          <h4>03 <span>算位数</span></h4>
          <div className="ct-envelopes">{messages.map(({text,budget,counts,bits},i)=>
            <article key={i} className="ct-mail" data-over={bits>budget} data-bits={bits}>
              <div><h5>{mailNames[i]}</h5><strong>{bits} / {budget} 位</strong></div>
              <code className="ct-message">{text}</code>
              <p className="ct-formula">{counts.map((n,j)=>n>0?<span key={j} title={symbols[j]+" 次数 × 码长"}>{symbols[j]} {n}×{codes[j].length}</span>:null)}</p>
              <p className="ct-budget">{bits>budget?"超出 "+(bits-budget)+" 位":"余 "+(budget-bits)+" 位"}</p>
            </article>)}</div>
        </section>
      </div>
      <footer className="ct-footer"><p role="status" className="ct-status">{paused?"已暂停。":notice}</p><button type="button" disabled={locked} onClick={send}>发送电报</button></footer>
    </section>
    <aside className="game-notes"><span className="mini-label">前缀码 / 二叉树</span><h3>读到一个符号就停。</h3>
      <p>若 A 用 0，B 用 00，收到 00 就可能读成两个 A，或者一个 B。给每个符号用不同的码，并让任何一个码都不是另一个码的开头。</p>
      <p>两封电报共用同一本码表，但各有预算。符号出现次数 × 它的码长，加起来就是电报需要的位数。满足两项规则，按「发送电报」通关。</p>
    </aside>
  </div>;
}
