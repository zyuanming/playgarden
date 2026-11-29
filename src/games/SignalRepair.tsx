// SPDX-License-Identifier: GPL-3.0-only
import {useEffect, useRef, useState} from "react";
import type {GameProps} from "../lib/types";
import {signalRepairLevels} from "./signalRepairLevels";
import {inspectSignal, parityGroups, type SignalAction} from "./signalRepairLogic";
import "./signalRepair.css";

const initial = "检查灯位，为每帧选一种处理，再提交。";
const actionText = (a: SignalAction) =>
  a === "keep" ? "原样交付" : a === "resend" ? "请重发" : "翻第 " + a + " 位";

export default function SignalRepair(props: GameProps) {
  return <Round key={props.level + ":" + props.resetToken} {...props}/>;
}

function Round({level, paused, undoToken, hintToken, onComplete, onStatus}: GameProps) {
  const board = signalRepairLevels[level] ?? signalRepairLevels[0];
  const [active, setActive] = useState(0);
  const [group, setGroup] = useState<number | null>(null);
  const [history, setHistory] = useState<(SignalAction | null)[][]>([]);
  const [won, setWon] = useState(false);
  const [notice, setNotice] = useState(initial);
  const choices = history.at(-1) ?? board.frames.map(() => null);
  const ready = choices.every(c => c !== null);
  const frame = board.frames[active];
  const info = inspectSignal(frame);
  const locked = paused || won;
  const live = useRef({onStatus, onComplete});
  live.current = {onStatus, onComplete};
  const seen = useRef({undoToken, hintToken});

  function report(message: string) {
    setNotice(message);
    live.current.onStatus(message);
  }
  useEffect(() => { live.current.onStatus(initial); }, []);
  useEffect(() => {
    if (seen.current.undoToken !== undoToken) {
      seen.current.undoToken = undoToken;
      if (!locked && history.length) {
        const previous = history.at(-2);
        const changed = choices.findIndex((c, i) => c !== (previous?.[i] ?? null));
        setHistory(history.slice(0, -1));
        if (changed >= 0) {setActive(changed);setGroup(null);}
        report("已撤销上一次处理选择。");
      }
    }
    if (seen.current.hintToken !== hintToken) {
      seen.current.hintToken = hintToken;
      if (!locked) report("先看总校验。总数为偶数时，即使局部校验出错，也不要翻灯。");
    }
  });
  function choose(action: SignalAction) {
    if (locked || choices[active] === action) return;
    setHistory([...history, choices.map((c, i) => i === active ? action : c)]);
    report("第 " + (active + 1) + " 帧已选：" + actionText(action) + "。");
  }
  function submit() {
    if (locked || !ready) return;
    const failed = board.frames.findIndex((f, i) => inspectSignal(f).action !== choices[i]);
    if (failed >= 0) {
      if (active !== failed) {setActive(failed);setGroup(null);}
      report("第 " + (failed + 1) + " 帧处理不正确。再对照局部与总校验。");
      return;
    }
    setWon(true);
    report("全部处理正确。可切换信号帧查看结果。");
    live.current.onComplete();
  }
  return <div className="puzzle-layout signal-repair" data-board={board.id} data-won={won}>
    <section className="sr-panel" aria-label="信号修补操作区">
      <header className="sr-head"><div><small>花园电台 / 接收台 {String(level + 1).padStart(2, "0")}</small>
        <h3>{board.title}</h3></div><span className="sr-beacon" aria-hidden="true"><i/><i/><i/></span></header>
      <div className="sr-body">
        <div className="sr-frames" data-count={board.frames.length} role="group" aria-label="接收帧">{board.frames.map((_, i) =>
          <button type="button" key={i} aria-pressed={active === i} disabled={paused}
            onClick={() => {setActive(i);setGroup(null);}}>
            <b>信号帧 {i + 1}</b><small>{choices[i] === null ? "待选" : actionText(choices[i])}</small>
          </button>)}</div>
        <section className="sr-display" aria-label="当前信号灯">
          <h4>01 / 接收灯列 <small>亮灯＝1</small></h4>
          <div className="sr-bits" aria-label="接收的八位信号">{[...frame].map((bit, i) =>
            <div className="sr-bit" key={i} data-lit={bit === "1"}
              data-probe={group !== null && parityGroups[group].positions.some(p => p === i + 1)}>
              <small>{i + 1}</small><strong>{bit}</strong>
            </div>)}</div>
          <h4>02 / 奇偶检查 <small>点校验，高亮对应灯位</small></h4>
          <div className="sr-probes" role="group" aria-label="四条奇偶校验">{parityGroups.map((g, i) =>
            <button key={g.label} type="button" aria-pressed={group === i} disabled={paused}
              data-odd={info.counts[i] % 2 === 1} onClick={() => setGroup(group === i ? null : i)}>
              <b>{g.label}</b><small>{i === 3 ? "全部八位" : g.positions.join(" · ")}</small>
              <span>{info.counts[i]} 亮 / {info.counts[i] % 2 ? "奇 · 异常" : "偶 · 通过"}</span>
            </button>)}</div>
        </section>
        <section className="sr-actions" aria-label="处理决定">
          <h4>03 / 处理决定</h4>
          <div className="sr-actionpair">{(["keep", "resend"] as const).map(a =>
            <button key={a} type="button" aria-pressed={choices[active] === a} disabled={locked} onClick={() => choose(a)}>{actionText(a)}</button>)}</div>
          <div className="sr-flips" role="group" aria-label="选一个要翻转的灯位">{[1,2,3,4,5,6,7,8].map(a =>
            <button key={a} type="button" aria-label={actionText(a)} aria-pressed={choices[active] === a}
              disabled={locked} onClick={() => choose(a)}>翻 {a}</button>)}</div>
          {!won && <button className="sr-submit" type="button" disabled={paused || !ready} onClick={submit}>提交处理</button>}
          <p className="sr-status" role="status">{paused ? "已暂停。" : notice}</p>
          {won && <div key={active} className="sr-result" data-action={info.action} aria-label="已确认的输出">
            {info.output === null ? <p><strong>请重发</strong> · 当前帧不交付，也不猜测数据。</p> : <>
              <p><strong>{actionText(info.action)}</strong>{typeof info.action === "number" ? ( " · " + frame[info.action - 1] + " → " + info.output[info.action - 1]) : " · 没有灯被翻转"}</p>
              <div className="sr-bits" aria-label="交付的八位信号">{[...info.output].map((bit, i) =>
                <div key={i} className="sr-bit" data-lit={bit === "1"} data-repaired={i + 1 === info.action}>
                  <small>{i + 1}</small><strong>{bit}</strong>
                </div>)}</div>
              <p>恢复的数据（第 3、5、6、7 位）：<output>{info.payload}</output></p>
            </>}
          </div>}
        </section>
      </div>
    </section>
    <aside className="game-notes">
      <span className="mini-label">扩展汉明码 / 单错可修</span><h3>查得出，不一定修得了。</h3>
      <p>每帧最多有两个不同位置被翻转。每组亮灯数为奇数，表示这组校验有异常。</p>
      <ol><li>把异常的局部校验编号 1、2、4 相加（不要把总校验算进去）。</li>
        <li>总校验为奇数时，翻转相加得到的位置；若和是 0，就翻第 8 位。</li>
        <li>总校验为偶数时，和为 0 就原样交付，否则请求重发。</li></ol>
      <p>用 Tab 切换控件，Enter 确认。延伸阅读：<a href="https://zyuanming.github.io/tech-articles/articles/2026-10-10-hamming-correct-errors/read.html" target="_blank" rel="noreferrer">错了一位，Hamming 码怎么自己找回来</a>。</p>
    </aside>
  </div>;
}
