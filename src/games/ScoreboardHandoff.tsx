// SPDX-License-Identifier: GPL-3.0-only
import { useEffect, useRef, useState } from "react";
import { ClipboardList } from "lucide-react";
import type { GameProps } from "../lib/types";
import {
  describeEvent,
  goals,
  handoffLevels,
  outcomeText,
  policyLabels,
  policyText,
  replay,
  type Outcome,
} from "./scoreboardHandoffLevels";
import "./scoreboardHandoff.css";

const storeKey = "playgarden.scoreboard-handoff.v1";
const intro = "选一份方案，再按到达顺序处理事件。";
const hints = [
  "看第二次写入：A 的任期比记分牌上的任期旧。",
  "要让 A 也写成功，就别让任期 42 先写进记分牌。",
  "发出新任期和记分牌记录新任期，是两件事。",
  "比较两份都让 A 写成功的方案：新负责人读到的是 100 还是 110？",
  "让记分牌先登记任期 42，再处理 A 的写入。",
  "两条消息同一任期。除了任期，还要比较顺序号。",
  "先比任期。旧任期的顺序号再大也不能压过新任期。",
  "挡住旧写入的任期，也要和分数一起恢复。",
  "迟到重试应该拿到原来的回复，而不是再次写入。",
  "同一请求编号改了内容，只有留着原回执才能认出冲突。",
  "X 记住的新任期，不会自动出现在 Y 上。",
  "最终分数相同也可能没过关。回看重启前，读到的快照是多少？",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "逐条对照发牌与记分牌接受写入的顺序。发牌方的任期不会自己进入记分牌。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "先找哪份时间线会让旧单生效，再看读分数的时点能不能读到它。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "任期相等时再比顺序。把两份相同顺序的单当作两次独立到达。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "先比任期。新任的一号可以接在旧任的高顺序号之后。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "对照重启前后的任期与顺序号。完整恢复需要保住拒绝旧单的依据。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "先查编号与内容。然后对比回执返回的分数和记分牌当前的分数。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "查回执要看任期和编号。新任使用同一编号会有自己的记录。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "先确定重启影响的是哪块牌，再查它是否还能取回原回执。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "逐块核对。X 登记或接收的任期不会改变 Y 的门槛。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "两块牌的回执分别保存。回执上的分数可能比此刻牌上的分数旧。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
  "逐个核对快照、旧单结果和两块牌的最终分数。后来的覆盖写会掩盖早先的错误。",
];
const statusSymbol = (o: Outcome) =>
  o === "ok"
    ? "✓"
    : ["stale", "outOfOrder", "unregistered", "conflict"].includes(o)
      ? "×"
      : o === "replay"
        ? "↶"
        : "●";
const display = (v: number | Outcome) =>
  typeof v === "number" ? String(v) : outcomeText[v];
type Draft = { choice: number; through: number };
export default function ScoreboardHandoff(props: GameProps) {
  return <Round key={props.level + ":" + props.resetToken} {...props} />;
}
function Round({
  level,
  paused,
  freshStart,
  onStatus,
  onComplete,
  hintToken,
  undoToken,
}: GameProps) {
  const board = handoffLevels[level] ?? handoffLevels[0],
    key = storeKey + ".round." + level;
  const start: Draft = { choice: 0, through: 0 };
  const [draft, setDraft] = useState<Draft>(() => {
    if (!freshStart)
      try {
        const saved = JSON.parse(
          localStorage.getItem(key) ?? "null",
        ) as Draft | null;
        if (
          saved &&
          Number.isInteger(saved.choice) &&
          Number.isInteger(saved.through) &&
          saved.through >= 0
        ) {
          const card = board.choices[saved.choice];
          if (card && saved.through < board.orders[card.order ?? 0].length)
            return saved;
        }
      } catch {
        /* Optional storage. */
      }
    return start;
  });
  const [won, setWon] = useState(false),
    [inspect, setInspect] = useState<number | null>(null);
  const [notice, setNotice] = useState(intro);
  const live = useRef({ onStatus, onComplete }),
    seen = useRef({ hintToken, undoToken });
  live.current = { onStatus, onComplete };
  const choice = board.choices[draft.choice],
    trace = replay(board, choice);
  const shown = trace[(inspect ?? draft.through) - 1],
    checks = goals(board, trace, draft.through);
  const over = draft.through === trace.length,
    locked = paused || won;
  const usesY =
    board.goal.value?.Y !== undefined ||
    board.orders.some((order) =>
      order.some((event) => "x" in event && event.x === "Y"),
    );
  const usesGrant = board.orders.some((order) =>
    order.some((event) => event.k === "grant"),
  );
  function say(s: string) {
    setNotice(s);
    live.current.onStatus(s);
  }
  function choose(i: number) {
    if (locked || i === draft.choice) return;
    setDraft({ choice: i, through: 0 });
    setInspect(null);
    say("换到方案 " + (i + 1) + "，从第一条事件开始。");
  }
  function step() {
    if (locked || over) return;
    const through = draft.through + 1;
    setDraft({ ...draft, through });
    setInspect(null);
    const row = trace[through - 1];
    if (through === trace.length) {
      const passed = goals(board, trace, through).every(
        (g) => g.result === "pass",
      );
      if (passed) {
        setWon(true);
        say("交班通过，所有目标都达成了。");
        live.current.onComplete();
      } else say("交班未通过，查看目标里的实际结果。");
    } else say("第 " + through + " 步：" + outcomeText[row.result] + "。");
  }
  useEffect(() => {
    try {
      // A finished replay starts over on the next visit; partial replays resume.
      localStorage.setItem(
        key,
        JSON.stringify(over ? { choice: draft.choice, through: 0 } : draft),
      );
    } catch {
      /* Optional storage. */
    }
  }, [key, draft, over]);
  useEffect(() => {
    live.current.onStatus(intro);
  }, []);
  useEffect(() => {
    if (seen.current.hintToken !== hintToken) {
      seen.current.hintToken = hintToken;
      if (!locked) say(hints[level] ?? intro);
    }
    if (seen.current.undoToken !== undoToken) {
      seen.current.undoToken = undoToken;
      if (!locked && draft.through) {
        setDraft({ ...draft, through: draft.through - 1 });
        setInspect(null);
        say("退回一条，记分牌恢复到处理前。");
      }
    }
  });
  return (
    <div
      className="puzzle-layout scoreboard-handoff"
      data-level={level + 1}
      data-won={won}
      data-choice={draft.choice + 1}
      data-through={draft.through}
    >
      <section className="sh-panel" aria-label="记分台工作区">
        <header className="sh-heading">
          <div>
            <small>
              校园赛场 / 交班单 {String(level + 1).padStart(2, "0")}
            </small>
            <h3>{board.title}</h3>
          </div>
          <ClipboardList aria-hidden="true" size={27} />
        </header>
        <div className="sh-content">
          <section className="sh-card" aria-label="目标">
            <h4>01 / 核对交班目标</h4>
            <ul className="sh-goals">
              {checks.map((c, j) => (
                <li key={j} data-goal={j + 1} data-result={c.result}>
                  <strong>
                    {c.label}：{display(c.expected)}
                  </strong>
                  <small>
                    {c.result === "pending"
                      ? "待验证"
                      : (c.result === "pass" ? "✓ " : "× ") +
                        "实际：" +
                        display(c.actual!)}
                  </small>
                </li>
              ))}
            </ul>
          </section>
          <section className="sh-card" aria-label="交班方案">
            <h4>02 / 选方案</h4>
            <div className="sh-options">
              {board.choices.map((c, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={"方案 " + (i + 1)}
                  aria-pressed={i === draft.choice}
                  disabled={locked}
                  onClick={() => choose(i)}
                >
                  <b>
                    {i + 1} · {policyLabels[c.policy]}
                  </b>
                  {(c.order !== null ||
                    board.choices.some((x) => !x.durable)) && (
                    <small>
                      {c.order !== null ? "时间线 " + (c.order + 1) : ""}
                      {c.order !== null && board.choices.some((x) => !x.durable)
                        ? " · "
                        : ""}
                      {board.choices.some((x) => !x.durable)
                        ? c.durable
                          ? "完整恢复"
                          : "只恢复分数"
                        : ""}
                    </small>
                  )}
                </button>
              ))}
            </div>
            <p>{policyText[choice.policy]}</p>
          </section>
          <section className="sh-card" aria-label="逐条回放">
            <h4>
              03 / 处理到达事件{" "}
              <small>
                {draft.through} / {trace.length}
              </small>
            </h4>
            <div
              className="sh-meters"
              data-four={usesY && usesGrant}
              aria-label="当前查看的记分牌"
              data-x={shown?.x ?? 100}
              data-y={shown?.y ?? 200}
              data-ex={shown?.eX ?? 41}
              data-ey={shown?.eY ?? 41}
              data-applied={shown?.applied ?? 0}
              data-issued={shown?.issued ?? 41}
            >
              {usesGrant && (
                <div>
                  <span>发牌方</span>
                  <b>{shown?.issued ?? 41}</b>
                  <small>已发出的任期</small>
                </div>
              )}
              <div>
                <span>记分牌 X</span>
                <b>{shown?.x ?? 100}</b>
                <small>
                  任期 {shown?.eX ?? 41} · 顺序 {shown?.sX ?? 0}
                </small>
              </div>
              {usesY && (
                <div>
                  <span>记分牌 Y</span>
                  <b>{shown?.y ?? 200}</b>
                  <small>
                    任期 {shown?.eY ?? 41} · 顺序 {shown?.sY ?? 0}
                  </small>
                </div>
              )}
              <div>
                <span>实际写入</span>
                <b>{shown?.applied ?? 0}</b>
                <small>成功提交次数</small>
              </div>
            </div>
            <div className="sh-actions">
              <button type="button" disabled={locked || over} onClick={step}>
                处理下一条
              </button>
              <button
                type="button"
                disabled={locked || !draft.through}
                onClick={() => {
                  setDraft({ ...draft, through: 0 });
                  setInspect(null);
                  say("已回到起点，方案不变。");
                }}
              >
                重置回放
              </button>
            </div>
            <p className="sh-notice" role="status">
              {paused ? "已暂停。" : notice}
            </p>
            <ol className="sh-timeline" aria-label="事件时间线">
              {trace.map((r, i) => {
                const executed = i < draft.through;
                return (
                  <li
                    key={r.event.label}
                    data-event={r.event.label}
                    data-outcome={executed ? r.result : "pending"}
                    data-read={executed ? r.savedRead : undefined}
                    data-reply={executed ? r.reply : undefined}
                    data-write={executed ? r.writeValue : undefined}
                  >
                    <button
                      type="button"
                      aria-label={"查看第 " + (i + 1) + " 条"}
                      aria-pressed={
                        executed && (inspect ?? draft.through) === i + 1
                      }
                      disabled={!executed || paused}
                      onClick={() => setInspect(i + 1)}
                    >
                      <span className="sh-index">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <b>
                          {describeEvent(
                            r.event,
                            executed ? r.writeValue : undefined,
                          )}
                        </b>
                        <small>
                          {executed
                            ? statusSymbol(r.result) +
                              " " +
                              outcomeText[r.result]
                            : "等待处理"}
                          {executed && r.savedRead !== undefined
                            ? " · 快照 " + r.savedRead
                            : ""}
                          {executed && r.reply !== undefined
                            ? " · 原回执 " +
                              r.reply +
                              "，当前 " +
                              (r.event.k === "write" && r.event.x === "Y"
                                ? r.y
                                : r.x)
                            : ""}
                        </small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </section>
      <aside className="game-notes">
        <span className="mini-label">分布式系统 / 交班顺序</span>
        <h3>发出的任期，记分牌知道吗？</h3>
        <ol>
          <li>
            写入的是完整分数，不是把数字直接加到当前分数。快照读早了，合法写入也可能丢掉更新。
          </li>
          <li>
            有的规则在写入时更新任期；有的要求先单独登记。看发牌方和记分牌的两个数字。
          </li>
          <li>重试拿到的旧回执只是旧回复，不代表记分牌退回了旧分数。</li>
        </ol>
        <p>
          <a
            href="https://zyuanming.github.io/tech-articles/articles/2026-10-12-leases-fencing-old-worker/read.html"
            target="_blank"
            rel="noreferrer"
          >
            读交班故事
          </a>{" "}
          ·{" "}
          <a
            href="https://zyuanming.github.io/tech-articles/articles/2026-10-23-fencing-stale-writers/read.html"
            target="_blank"
            rel="noreferrer"
          >
            读任期和重试的原理
          </a>
        </p>
      </aside>
    </div>
  );
}
