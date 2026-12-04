// SPDX-License-Identifier: GPL-3.0-only
import { useEffect, useRef, useState } from "react";
import type { GameProps } from "../lib/types";
import { butterflyLevels, close, direct, norm, pairClose, probes, simulate, type Complex } from "./butterflyLevels";
import "./butterflyWorkbench.css";

const store = "playgarden.fft-butterfly-workbench.v1";
const number = (n: number) => String(Math.round(n * 1000) / 1000).replace("-", "−");
const complex = ([r, i]: Complex) => Math.abs(i) < 1e-8 ? number(r) :
  number(r) + (i < 0 ? " − " : " + ") + number(Math.abs(i)) + "i";
type Draft = { card: number; stage: 0 | 1; pair: number };

function VectorScope({ vectors }: {vectors: {label: string; value: Complex}[]}) {
  const scale = 35 / Math.max(1, ...vectors.flatMap(({value}) => value.map(Math.abs)));
  return <div className="bw-scope">
    <svg viewBox="0 0 120 96" role="img" aria-label="复平面箭头：横为实部，竖为虚部">
      <path d="M9 48H112 M59 85V9" stroke="#829aaa" strokeDasharray="2 3" />
      <text x="112" y="43">实</text><text x="64" y="12">虚</text>
      {vectors.map(({value: [r,i]}, j) => {
        const x = 59 + r * scale, y = 48 - i * scale;
        const length = Math.hypot(x - 59, y - 48);
        const dx = length ? (x - 59) / length : 0, dy = length ? (y - 48) / length : 0;
        const ink = ["#6cf0bb","#ffc878","#a7baff","#f0a5ed"][j];
        return <g key={j} stroke={ink} fill={ink}>
          <path d={`M59 48L${x} ${y}`} strokeWidth="2.5" strokeDasharray={j ? "3 2" : undefined}/>
          {length > 0.01 ? <path d={`M${x} ${y}l${-6*dx-2.8*dy} ${-6*dy+2.8*dx}l${5.6*dy} ${-5.6*dx}z`}/> :
            <circle cx="59" cy="48" r={2+j}/>}
        </g>;
      })}
    </svg>
    <ul>{vectors.map(({label,value},j) => <li key={j}><span data-ink={j}>{label}</span><b>{complex(value)}</b></li>)}</ul>
  </div>;
}

export default function ButterflyWorkbench(p: GameProps) {
  return <Round key={p.level+":"+p.resetToken} {...p}/>;
}

function Round({level, paused, freshStart, hintToken, undoToken, onComplete, onStatus}: GameProps) {
  const board = butterflyLevels[level] ?? butterflyLevels[0];
  const probe = probes.find(p => p.id === board.id);
  const cards = probe?.picks ?? board.plans;
  const stepCount = board.input.length / 2;
  const key = store + ".round." + level;
  const begin: Draft = {card: 0, stage: 0, pair: 0};
  const [draft,setDraft] = useState<Draft>(() => {
    if (!freshStart) try {
      const s = JSON.parse(localStorage.getItem(key) ?? "null") as Draft | null;
      if (s && Number.isInteger(s.card) && s.card >= 0 && s.card < cards.length &&
          Number.isInteger(s.pair) && s.pair >= 0 && s.pair < stepCount &&
          (s.stage === 0 || s.stage === 1)) return s;
    } catch { /* Optional storage. */ }
    return begin;
  });
  const [result,setResult] = useState<"pending"|"pass"|"fail">("pending");
  const [notice,setNotice] = useState("");
  const seen = useRef({hintToken,undoToken});
  const callbacks = useRef({onStatus,onComplete});
  callbacks.current = {onStatus,onComplete};
  const expect = direct(board.input);
  const plan = board.plans[draft.card] ?? board.plans[0];
  const trial = probe ? null : simulate(board.input, plan);
  const meter = probe?.picks[draft.card];
  const measured = probe && meter ? [
    {label:"标准板", value:expect[meter.bin]},
    ...probe.faultPlans.map((p) => ({label:p.label,value:simulate(board.input,p).bins[meter.bin]})),
  ] : [];
  const checks = probe && meter ? measured.slice(1).map(({label,value}) => ({
    label, need:"应与标准板不同", got:meter.measurement === "power" ? number(norm(value)) : complex(value),
    pass:meter.measurement === "power" ? !close(norm(value),norm(measured[0].value)) : !pairClose(value,measured[0].value),
  })) : trial ? board.checks.map((k) => k === "all" ? ({
    label:"全频谱", need:"所有频点一致", got: trial.bins.filter((z,i)=>pairClose(z,expect[i])).length+"/"+expect.length+" 个吻合", pass:trial.bins.every((z,i)=>pairClose(z,expect[i])),
  }) : k === "budget" ? ({
    label:"复数乘法项", need:"≤ "+board.budget, got:String(trial.cost), pass:trial.cost <= board.budget,
  }) : k === "power" ? ({
    label:"全频谱功率", need:"所有频点一致", got:"功率已对比", pass:trial.bins.every((z,i)=>close(norm(z),norm(expect[i]))),
  }) : ({
    label:"频点 "+k, need:complex(expect[k]), got:complex(trial.bins[k]), pass:pairClose(trial.bins[k],expect[k]),
  })) : [];
  const trace = trial?.trace?.[draft.pair];
  const locked = paused || result === "pass";
  function say(text: string) { setNotice(text); callbacks.current.onStatus(text); }
  function choose(card: number) {
    if (locked || card === draft.card) return;
    setDraft({card,stage:0,pair:0});
    setResult("pending");
    say("已选 "+(card+1)+" 号卡。");
  }
  function run() {
    if (locked) return;
    if (!probe && !draft.stage && trial?.trace) {
      setDraft({...draft,stage:1});
      say("输入已分流。查看当前蝶形，再核对输出。");
      return;
    }
    setDraft({...draft,stage:1});
    if (checks.every((c)=>c.pass)) {
      setResult("pass");
      say(probe ? "诊断通过：这个仪表找出了全部故障。" : "验收通过：所有条件均符合。");
      callbacks.current.onComplete();
    } else {
      setResult("fail");
      say(probe ? "有故障没被发现。换一个频点或仪表再试。" : "有条件未达标。对照实际读数再选一张卡。");
    }
  }
  useEffect(() => {
    try { localStorage.setItem(key,JSON.stringify(result === "pass" ? {...draft,stage:0} : draft)); } catch { /* Optional storage. */ }
  },[key,draft,result]);
  useEffect(() => { callbacks.current.onStatus("选卡，查看读数，再交付。"); },[]);
  useEffect(() => {
    if (seen.current.hintToken !== hintToken) {
      seen.current.hintToken = hintToken;
      if (!locked) say(board.hint);
    }
    if (seen.current.undoToken !== undoToken) {
      seen.current.undoToken = undoToken;
      if (!locked && draft.stage) {setDraft({...draft,stage:0});setResult("pending");say("已退回选卡。");}
    }
  });
  return <div className="puzzle-layout butterfly-workbench" data-level={board.id} data-card={draft.card+1} data-stage={draft.stage} data-result={result}>
    <section className="bw-panel" aria-label="蝶形工作区">
      <header className="bw-header"><div><small>频谱实验室 / 工单 {String(board.id).padStart(2,"0")}</small><h3>{board.title}</h3></div><span aria-hidden="true">Σ</span></header>
      <div className="bw-body">
        <p className="bw-lead">{probe ? "任选一个仪表。找出能区分标准板和每一块故障板的读数。" :
          "任选一张配线卡。让输入分流并核对输出，所有验收项都通过才算交付。"}</p>
        <div className="bw-samples" aria-label="编号输入">{board.input.map((v,j)=><span key={j}><small>{j}</small><b>{number(v)}</b></span>)}</div>
        <section className="bw-box"><h4>01 / {probe ? "拨仪表" : "选配线"}</h4>
          <div className="bw-cards" role="group" aria-label="工作卡" onKeyDown={(e)=>{
            if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key) || locked) return;
            e.preventDefault();
            const next = (draft.card + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) + cards.length) % cards.length;
            choose(next);
            e.currentTarget.querySelectorAll("button")[next]?.focus();
          }}>
            {cards.map((card,i)=><button key={i} type="button" aria-pressed={i===draft.card} data-card-option={i+1} disabled={locked} onClick={()=>choose(i)}><span>{i+1}</span>{card.label}</button>)}
          </div>
          <button className="bw-run" type="button" disabled={locked} onClick={run}>{probe ? "测量并验收" : !draft.stage && trial?.trace ? "分流输入" : "核对输出"}</button>
          <p className="bw-notice" role="status">{notice || (draft.stage ? "已恢复上次的测读位置。" : "可用方向键切换卡片，也可以直接点选。")}</p>
        </section>
        {!probe && !!draft.stage && trial && <section className="bw-box" aria-label="蝶形示波器"><h4>02 / {trace ? "蝶形示波器" : "直接计算"}</h4>
          {trace && trial.parts ? <>
            <div className="bw-branches">{trial.parts.map((xs,j)=><div key={j} data-branch={j === 0 ? "even" : "odd"}><small>{plan.split === "halves" ? (j ? "后半输入" : "前半输入") : (j ? "奇位输入" : "偶位输入")}</small><div>{xs.map((x,i)=><b key={i}>{number(x)}</b>)}</div></div>)}</div>
            <div className="bw-pager"><button type="button" disabled={draft.pair===0 || paused} onClick={()=>setDraft({...draft,pair:draft.pair-1})}>上一对</button><strong>第 {draft.pair} 对</strong><button type="button" disabled={draft.pair+1>=stepCount || paused} onClick={()=>setDraft({...draft,pair:draft.pair+1})}>下一对</button></div>
            <div className="bw-wiring"><span>E = <b>{complex(trace.e)}</b></span><span>O = <b>{complex(trace.o)}</b></span><span>转因子 W = <b>{complex(trace.weight)}</b></span><span>W × O = <b>{complex(trace.spun)}</b></span>
              <span>上出口 E + W × O → {trace.slots[plan.swapPair === trace.k ? 1 : 0]} 号槽</span><span>下出口 E {plan.wiring === "duplicate" ? "+" : "−"} W × O → {trace.slots[plan.swapPair === trace.k ? 0 : 1]} 号槽</span></div>
            <VectorScope vectors={[{label:"上出口",value:trace.plus},{label:"下出口",value:trace.minus}]}/>
          </> : <p>每个频点分别累加 {board.input.length} 个乘法项。</p>}
          <details><summary>展开全频谱：实部 / 虚部</summary><table><thead><tr><th>频点</th><th>实部</th><th>虚部</th></tr></thead>
            <tbody>{trial.bins.map(([r,i],k)=><tr key={k}><th scope="row">{k}</th><td>{number(r)}</td><td>{number(i)}</td></tr>)}</tbody></table></details>
        </section>}
        <section className="bw-box"><h4>{probe ? "02 / 仪表读数" : "03 / 验收单"}</h4>
          {probe && result !== "pending" && meter && (meter.measurement === "complex" ?
            <VectorScope vectors={measured}/> :
            <div className="bw-powers">{measured.map(({label,value})=><div key={label}><span>{label}</span><b>{number(norm(value))}</b><div aria-hidden="true"><i style={{width:(100 * norm(value) / Math.max(1,...measured.map(m=>norm(m.value))))+"%"}}/></div></div>)}</div>)}
          {probe && result === "pending" ? <p>测完后，对照标准板检查各故障板。</p> :
            <ul className="bw-checks">{checks.map((c,j)=><li key={j} data-check={j+1} data-state={result==="pending"?"pending":c.pass?"pass":"fail"}><div><b>{c.label}</b><small>{c.need}</small></div><strong>{result==="pending"?"待核对":(c.pass?"✓ ":"× ")+c.got}</strong></li>)}</ul>}
          {!probe && <small className="bw-foot">乘法项是教学计数：逐项计算每频点算 N 项；每个蝶形算一项，转因子为 1 也计入。</small>}
        </section>
      </div>
    </section>
  </div>;
}
