// SPDX-License-Identifier: GPL-3.0-only
import { useEffect, useRef, useState } from "react";
import { LockKeyhole, Timer, Video } from "lucide-react";
import type { GameProps } from "../lib/types";
import {
  benches,
  fieldLabel,
  initial,
  isValidOrder,
  passesGoal,
  readout,
  run,
} from "./fixedStepBenchLevels";
import "./fixedStepBench.css";

const storage = "playgarden.fixed-step-bench.v1";
const intro = "选中两张时间卡交换位置，再逐帧检验。";
const article =
  "https://zyuanming.github.io/tech-articles/articles/2026-10-09-fixed-timestep-two-clocks/read.html";
export default function FixedStepBench(props: GameProps) {
  return <Bench key={props.level + ":" + props.resetToken} {...props} />;
}
function Track({
  name,
  value,
  max,
  image,
}: {
  name: string;
  value: number | null;
  max: number;
  image?: boolean;
}) {
  const Icon = image ? Video : Timer;
  return (
    <div className="fs-track" data-image={Boolean(image)}>
      <div>
        <span>
          <Icon size={16} aria-hidden="true" />
          {name}
        </span>
        <strong>{value ?? "积压 · 无插值"}</strong>
      </div>
      <div className="fs-gauge" aria-hidden="true">
        {value !== null && <i style={{ left: (100 * value) / max + "%" }} />}
      </div>
    </div>
  );
}
function Bench({
  level,
  paused,
  freshStart,
  undoToken,
  hintToken,
  onStatus,
  onComplete,
}: GameProps) {
  const board = benches[level] ?? benches[0];
  const key = storage + ".round." + level;
  const [history, setHistory] = useState<number[][]>(() => {
    if (!freshStart)
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
        if (
          Array.isArray(saved) &&
          saved.length &&
          saved.length <= 61 &&
          saved.every((v) => isValidOrder(board, v))
        )
          return saved;
      } catch {
        /* Storage not required. */
      }
    return [initial(board)];
  });
  const order = history[history.length - 1];
  const n = order.length,
    railMax = Math.max(
      10,
      Math.ceil(order.reduce((a, b) => a + b, 0) / 10) * 10,
    );
  const trace = run(order, board.caps);
  const [pick, setPick] = useState<number | null>(null),
    [cursor, setCursor] = useState(0),
    [seenRows, setSeenRows] = useState(0);
  const [running, setRunning] = useState(false),
    [won, setWon] = useState(false),
    [notice, setNotice] = useState(intro);
  const seen = useRef({ undoToken, hintToken }),
    live = useRef({ onStatus, onComplete });
  live.current = { onStatus, onComplete };
  const shown = trace[cursor - 1],
    ended = seenRows === n;
  const locked = paused || won;
  function say(s: string) {
    setNotice(s);
    live.current.onStatus(s);
  }
  function resetTrace() {
    setCursor(0);
    setSeenRows(0);
    setRunning(false);
    setPick(null);
  }
  function swap(i: number) {
    if (locked || running || board.fixed?.[i + 1] !== undefined) return;
    if (pick === null) {
      setPick(i);
      say("已选第 " + (i + 1) + " 格，再选另一张卡交换。");
      return;
    }
    if (pick === i || order[pick] === order[i]) {
      setPick(null);
      say(intro);
      return;
    }
    const next = [...order];
    [next[pick], next[i]] = [next[i], next[pick]];
    setHistory([...history.slice(-60), next]);
    resetTrace();
    say("已交换第 " + (pick + 1) + "、" + (i + 1) + " 格。");
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(history));
    } catch {
      /* Storage not required. */
    }
  }, [history, key]);
  useEffect(() => {
    live.current.onStatus(intro);
  }, []);
  useEffect(() => {
    if (hintToken !== seen.current.hintToken) {
      seen.current.hintToken = hintToken;
      if (!locked) say(board.hint);
    }
    if (undoToken !== seen.current.undoToken) {
      seen.current.undoToken = undoToken;
      if (!locked && history.length > 1) {
        setHistory(history.slice(0, -1));
        resetTrace();
        say("撤销了上一次交换。");
      }
    }
  });
  function advance() {
    if (locked || ended) return;
    const slot = seenRows + 1;
    setPick(null);
    setCursor(slot);
    setSeenRows(slot);
    if (slot < n) return;
    setRunning(false);
    if (board.goals.every((g) => passesGoal(g, trace[g[0] - 1][g[1]]))) {
      setWon(true);
      say("检验通过。所有目标都达成了。");
      live.current.onComplete();
    } else say("还没通过。看未达标的读数，换卡再试。");
  }
  useEffect(() => {
    if (!running || locked || ended) return;
    const t = window.setTimeout(advance, 540);
    return () => window.clearTimeout(t);
  });
  return (
    <div
      className="puzzle-layout fixed-step-bench"
      data-level={level + 1}
      data-won={won}
      data-arrangement={order.join(",")}
    >
      <section className="fs-panel" aria-label="双钟调试工作台">
        <header className="fs-head">
          <div>
            <small>
              物理实验室 / 工单 {String(level + 1).padStart(2, "0")}
            </small>
            <h3>{board.title}</h3>
          </div>
          <Timer size={28} aria-hidden="true" />
        </header>
        <div className="fs-body">
          <section className="fs-card" aria-label="时间卡">
            <h4>01 / 排时间卡</h4>
            <p>
              物理每积满 10 ms
              才能跑一步，每帧最多跑标出的步数。没用完的时间留给下一帧。
            </p>
            <div
              className="fs-slots"
              style={{
                gridTemplateColumns: "repeat(" + n + ", minmax(0, 1fr))",
              }}
            >
              {order.map((ms, i) => {
                const fixed = board.fixed?.[i + 1] !== undefined;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={
                      "第 " +
                      (i + 1) +
                      " 格，" +
                      ms +
                      " 毫秒，最多 " +
                      board.caps[i] +
                      " 步" +
                      (fixed ? "，锁定" : "")
                    }
                    data-slot={i + 1}
                    data-ms={ms}
                    data-active={cursor === i + 1}
                    aria-pressed={pick === i}
                    disabled={locked || fixed || running}
                    onClick={() => swap(i)}
                  >
                    <small>
                      {fixed && <LockKeyhole size={10} aria-hidden="true" />}
                      {i + 1}
                    </small>
                    <strong>
                      {ms}
                      <span> ms</span>
                    </strong>
                    <small>≤{board.caps[i]} 步</small>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="fs-card" aria-label="双轨读数">
            <h4>02 / 看两条轨道</h4>
            <p
              className="fs-current"
              data-steps={shown?.moved ?? 0}
              data-carry={shown?.carry ?? 0}
              data-elapsed={shown?.elapsed ?? 0}
            >
              {shown
                ? "第 " +
                  cursor +
                  " 帧 · 已过 " +
                  shown.elapsed +
                  " ms · 跑 " +
                  shown.moved +
                  " 步 · 剩 " +
                  shown.carry +
                  " ms"
                : "就绪 · 两条轨道从 0 开始"}
            </p>
            <div
              className="fs-tracks"
              data-physics={10 * (shown?.ticks ?? 0)}
              data-display={shown ? (shown.image ?? "backlog") : 0}
            >
              <Track
                name="物理刻度"
                value={10 * (shown?.ticks ?? 0)}
                max={railMax}
              />
              <Track
                name="画面刻度"
                value={shown ? shown.image : 0}
                max={railMax}
                image
              />
            </div>
            <div className="fs-controls">
              <button
                type="button"
                disabled={locked || ended || running}
                onClick={advance}
              >
                跑一帧
              </button>
              <button
                type="button"
                disabled={locked || ended}
                onClick={() => {
                  setPick(null);
                  setRunning(!running);
                }}
              >
                {running ? "暂停播放" : seenRows ? "继续播放" : "自动播放"}
              </button>
              <button
                type="button"
                disabled={locked || (!seenRows && !running)}
                onClick={resetTrace}
              >
                重置回放
              </button>
            </div>
            {!!seenRows && (
              <div className="fs-frames" aria-label="回看已执行帧">
                {trace.slice(0, seenRows).map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={cursor === i + 1}
                    disabled={paused}
                    onClick={() => {
                      setRunning(false);
                      setCursor(i + 1);
                    }}
                  >
                    看第 {i + 1} 帧
                  </button>
                ))}
              </div>
            )}
          </section>
          <section className="fs-card" aria-label="目标清单">
            <h4>03 / 核对目标</h4>
            <ul className="fs-goals">
              {board.goals.map((g, j) => {
                const [slot, field, op, target] = g,
                  executed = seenRows >= slot,
                  actual = trace[slot - 1][field],
                  ok = executed && passesGoal(g, actual);
                return (
                  <li
                    key={j}
                    data-goal={j + 1}
                    data-result={executed ? (ok ? "pass" : "fail") : "pending"}
                  >
                    <strong>
                      第 {slot} 帧 · {fieldLabel[field]}
                      {target === null
                        ? "："
                        : op === "="
                          ? " = "
                          : op === "<="
                            ? " ≤ "
                            : " ≥ "}
                      {readout(field, target)}
                    </strong>
                    <span>
                      {executed
                        ? (ok ? "✓ 达标" : "× 未达标") +
                          " · 实测 " +
                          readout(field, actual)
                        : "待运行"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="fs-notice" role="status">
              {paused ? "已暂停。" : notice}
            </p>
          </section>
        </div>
      </section>
      <aside className="game-notes">
        <span className="mini-label">固定时间步长 / 画面插值</span>
        <h3>物理走了几步，画面看到哪？</h3>
        <ol>
          <li>
            物理轨道只按整步推进，一步移 10 格。0 ms
            新时间也可能消化前面的积压。
          </li>
          <li>
            跑过一步以后，若剩余不到 10
            ms，画面就在上一格和当前格之间按剩余时间取点。
          </li>
          <li>
            还欠整步时，调试台保留积压并暂不显示插值读数。步数上限不等于丢弃积压。
          </li>
        </ol>
        <p>
          点按或用 Tab 和 Enter 选两张卡交换。重置回放保留卡牌顺序。
          <a href={article} target="_blank" rel="noreferrer">
            阅读固定时间步长的原文
          </a>
          。
        </p>
      </aside>
    </div>
  );
}
