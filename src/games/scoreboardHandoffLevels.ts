// SPDX-License-Identifier: GPL-3.0-only
import { handoffExpansion } from "./scoreboardHandoffExpansion";

export type ResourceId = "X" | "Y";
export type Policy = "blind" | "epoch" | "sequence" | "register" | "receipt";
export type Outcome =
  | "ok"
  | "stale"
  | "outOfOrder"
  | "unregistered"
  | "conflict"
  | "replay"
  | "granted"
  | "read"
  | "registered"
  | "ignored"
  | "restarted";
type Labeled = { label: string };
export type Event = Labeled &
  (
    | { k: "grant"; e: number }
    | { k: "mark"; x: ResourceId; e: number }
    | { k: "read" | "restart"; x: ResourceId }
    | ({ k: "write"; x: ResourceId; e: number; s: number; id: string } & (
        { v: number } | { from: string; delta: number }
      ))
  );
export type Choice = { policy: Policy; order: number | null; durable: boolean };
type Goal = {
  value?: Partial<Record<ResourceId, number>>;
  steps?: Record<string, Outcome>;
  read?: Record<string, number>;
  applied?: number;
};
export type HandoffLevel = {
  id: number;
  title: string;
  orders: Event[][];
  choices: Choice[];
  goal: Goal;
};
export const handoffLevels: HandoffLevel[] = [
  {
    id: 1,
    title: "谁最后写",
    orders: [
      [
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
      ],
    ],
    choices: [
      { policy: "blind", order: null, durable: true },
      { policy: "epoch", order: null, durable: true },
    ],
    goal: { value: { X: 120 }, steps: { A: "stale" } },
  },
  {
    id: 2,
    title: "先写入的一笔",
    orders: [
      [
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
      ],
      [
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
      ],
    ],
    choices: [
      { policy: "epoch", order: 0, durable: true },
      { policy: "epoch", order: 1, durable: true },
    ],
    goal: { value: { X: 120 }, steps: { A: "ok", B: "ok" } },
  },
  {
    id: 3,
    title: "发牌之后",
    orders: [
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
      ],
    ],
    choices: [
      { policy: "epoch", order: null, durable: true },
      { policy: "register", order: null, durable: true },
    ],
    goal: { value: { X: 120 }, steps: { A: "ok", B: "ok" } },
  },
  {
    id: 4,
    title: "先登记，再读",
    orders: [
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "read", k: "read", x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "register", k: "mark", e: 42, x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
      ],
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "register", k: "mark", e: 42, x: "X" },
        { label: "read", k: "read", x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
      ],
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "register", k: "mark", e: 42, x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "read", k: "read", x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
      ],
    ],
    choices: [
      { policy: "register", order: 0, durable: true },
      { policy: "register", order: 1, durable: true },
      { policy: "register", order: 2, durable: true },
    ],
    goal: { value: { X: 130 }, steps: { A: "ok", write: "ok" } },
  },
  {
    id: 5,
    title: "迟到也有代价",
    orders: [
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "register", k: "mark", e: 42, x: "X" },
        { label: "read", k: "read", x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
      ],
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "register", k: "mark", e: 42, x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "read", k: "read", x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
      ],
    ],
    choices: [
      { policy: "register", order: 0, durable: true },
      { policy: "register", order: 1, durable: true },
    ],
    goal: { value: { X: 120 }, steps: { A: "stale", write: "ok" } },
  },
  {
    id: 6,
    title: "同一任的旧消息",
    orders: [
      [
        { label: "N", k: "write", e: 42, s: 2, v: 125, id: "N", x: "X" },
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
      ],
    ],
    choices: [
      { policy: "epoch", order: null, durable: true },
      { policy: "sequence", order: null, durable: true },
    ],
    goal: { value: { X: 125 }, steps: { B: "outOfOrder" } },
  },
  {
    id: 7,
    title: "新版从第一张开始",
    orders: [
      [
        { label: "O", k: "write", e: 41, s: 9, v: 111, id: "O", x: "X" },
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "Back", k: "write", e: 41, s: 10, v: 112, id: "Back", x: "X" },
        { label: "Prev", k: "write", e: 42, s: 1, v: 119, id: "Prev", x: "X" },
      ],
    ],
    choices: [
      { policy: "epoch", order: null, durable: true },
      { policy: "sequence", order: null, durable: true },
      { policy: "register", order: null, durable: true },
    ],
    goal: {
      value: { X: 120 },
      steps: { B: "ok", Back: "stale", Prev: "outOfOrder" },
    },
  },
  {
    id: 8,
    title: "重启后还记得吗",
    orders: [
      [
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "restart", k: "restart", x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
      ],
    ],
    choices: [
      { policy: "epoch", order: null, durable: false },
      { policy: "epoch", order: null, durable: true },
    ],
    goal: { value: { X: 120 }, steps: { A: "stale" } },
  },
  {
    id: 9,
    title: "回执回来晚了",
    orders: [
      [
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "Ar", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
      ],
    ],
    choices: [
      { policy: "epoch", order: null, durable: true },
      { policy: "sequence", order: null, durable: true },
      { policy: "receipt", order: null, durable: true },
    ],
    goal: { value: { X: 120 }, steps: { Ar: "replay" }, applied: 2 },
  },
  {
    id: 10,
    title: "旧编号，换了内容",
    orders: [
      [
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "restart", k: "restart", x: "X" },
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "Ac", k: "write", e: 41, s: 1, v: 111, id: "A", x: "X" },
      ],
    ],
    choices: [
      { policy: "receipt", order: null, durable: false },
      { policy: "receipt", order: null, durable: true },
      { policy: "sequence", order: null, durable: true },
    ],
    goal: { value: { X: 120 }, steps: { Ac: "conflict" }, applied: 2 },
  },
  {
    id: 11,
    title: "两块记分牌",
    orders: [
      [
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "AY", k: "write", e: 41, s: 1, v: 210, id: "AY", x: "Y" },
      ],
      [
        { label: "B", k: "write", e: 42, s: 1, v: 120, id: "B", x: "X" },
        { label: "BY", k: "write", e: 42, s: 1, v: 220, id: "BY", x: "Y" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "AY", k: "write", e: 41, s: 1, v: 210, id: "AY", x: "Y" },
      ],
    ],
    choices: [
      { policy: "epoch", order: 0, durable: true },
      { policy: "epoch", order: 1, durable: true },
    ],
    goal: { value: { X: 120, Y: 220 }, steps: { A: "stale", AY: "stale" } },
  },
  {
    id: 12,
    title: "交接后的最后一笔",
    orders: [
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "register", k: "mark", e: 42, x: "X" },
        { label: "read", k: "read", x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
        { label: "restart", k: "restart", x: "X" },
        { label: "N", k: "write", e: 42, s: 2, v: 135, id: "N", x: "X" },
        { label: "Late", k: "write", e: 41, s: 2, v: 112, id: "Late", x: "X" },
        {
          label: "Future",
          k: "write",
          e: 43,
          s: 1,
          v: 140,
          id: "Future",
          x: "X",
        },
      ],
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "read", k: "read", x: "X" },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "register", k: "mark", e: 42, x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
        { label: "restart", k: "restart", x: "X" },
        { label: "N", k: "write", e: 42, s: 2, v: 135, id: "N", x: "X" },
        { label: "Late", k: "write", e: 41, s: 2, v: 112, id: "Late", x: "X" },
        {
          label: "Future",
          k: "write",
          e: 43,
          s: 1,
          v: 140,
          id: "Future",
          x: "X",
        },
      ],
      [
        { label: "grant", k: "grant", e: 42 },
        { label: "A", k: "write", e: 41, s: 1, v: 110, id: "A", x: "X" },
        { label: "register", k: "mark", e: 42, x: "X" },
        { label: "read", k: "read", x: "X" },
        {
          label: "write",
          k: "write",
          e: 42,
          s: 1,
          from: "read",
          delta: 20,
          id: "write",
          x: "X",
        },
        { label: "restart", k: "restart", x: "X" },
        { label: "Late", k: "write", e: 41, s: 2, v: 112, id: "Late", x: "X" },
        { label: "N", k: "write", e: 42, s: 2, v: 135, id: "N", x: "X" },
        {
          label: "Future",
          k: "write",
          e: 43,
          s: 1,
          v: 140,
          id: "Future",
          x: "X",
        },
      ],
    ],
    choices: [
      { policy: "register", order: 0, durable: true },
      { policy: "register", order: 1, durable: true },
      { policy: "register", order: 2, durable: false },
      { policy: "epoch", order: 0, durable: true },
    ],
    goal: {
      value: { X: 135 },
      read: { read: 110 },
      steps: { Late: "stale", N: "ok", Future: "unregistered" },
      applied: 3,
    },
  },
  ...handoffExpansion,
];
type Receipt = { sequence: number; value: number };
type Board = {
  value: number;
  term: number;
  sequence: number;
  receipts: Map<string, Receipt>;
};
export const policyLabels: Record<Policy, string> = {
  blind: "照收写入",
  epoch: "按任期收写入",
  sequence: "按任期和顺序",
  register: "先登记任期",
  receipt: "按顺序并留回执",
};
export const policyText: Record<Policy, string> = {
  blind: "不看任期，后到的更新会直接覆盖记分牌。",
  epoch: "写入时才更新记分牌的任期；发出新任期本身不会更新记分牌。",
  sequence: "先比任期，再比同一任期的顺序号。两个编号都相同不算更新。",
  register: "记分牌先登记新任期；只接受与登记任期一致的写入。",
  receipt: "先查同一任期的请求回执；相同请求不重写，改了内容则拒绝。",
};
export const outcomeText: Record<Outcome, string> = {
  ok: "写入成功",
  stale: "拒绝 · 旧任期",
  outOfOrder: "拒绝 · 顺序过旧",
  unregistered: "拒绝 · 尚未登记",
  conflict: "拒绝 · 请求编号冲突",
  replay: "重放原回执",
  granted: "发出新任期",
  read: "读取快照",
  registered: "已登记",
  ignored: "未登记 · 规则不处理此事件",
  restarted: "已重启",
};

export function replay(level: HandoffLevel, choice: Choice) {
  const make = (value: number): Board => ({
    value,
    term: 41,
    sequence: 0,
    receipts: new Map(),
  });
  const boards = { X: make(100), Y: make(200) },
    snapshots: Record<string, number> = {};
  let issued = 41,
    applied = 0;
  return level.orders[choice.order ?? 0].map((event) => {
    let result: Outcome,
      savedRead: number | undefined,
      reply: number | undefined,
      writeValue: number | undefined;
    if (event.k === "grant") {
      issued = event.e;
      result = "granted";
    } else {
      const board = boards[event.x];
      if (event.k === "restart") {
        if (!choice.durable) {
          board.term = 0;
          board.sequence = 0;
          board.receipts.clear();
        }
        result = "restarted";
      } else if (event.k === "read") {
        savedRead = board.value;
        snapshots[event.label] = savedRead;
        result = "read";
      } else if (event.k === "mark") {
        if (choice.policy === "register" && event.e > board.term) {
          board.term = event.e;
          board.sequence = 0;
          result = "registered";
        } else result = "ignored";
      } else if (event.k === "write") {
        writeValue =
          "v" in event ? event.v : snapshots[event.from] + event.delta;
        const dedupKey = JSON.stringify([event.e, event.id]);
        const receipt =
          choice.policy === "receipt"
            ? board.receipts.get(dedupKey)
            : undefined;
        if (receipt) {
          result =
            receipt.sequence === event.s && receipt.value === writeValue
              ? "replay"
              : "conflict";
          if (result === "replay") reply = receipt.value;
        } else if (choice.policy !== "blind" && event.e < board.term)
          result = "stale";
        else if (choice.policy === "register" && event.e > board.term)
          result = "unregistered";
        else if (
          (choice.policy === "sequence" || choice.policy === "receipt") &&
          event.e === board.term &&
          event.s <= board.sequence
        )
          result = "outOfOrder";
        else {
          result = "ok";
          board.value = writeValue;
          applied++;
          if (choice.policy !== "blind") {
            board.term = event.e;
            board.sequence = event.s;
          }
          if (choice.policy === "receipt")
            board.receipts.set(dedupKey, {
              sequence: event.s,
              value: writeValue,
            });
        }
      } else throw new Error("Unknown scoreboard event");
    }
    return {
      event,
      result,
      issued,
      applied,
      savedRead,
      reply,
      writeValue,
      x: boards.X.value,
      y: boards.Y.value,
      eX: boards.X.term,
      eY: boards.Y.term,
      sX: boards.X.sequence,
      sY: boards.Y.sequence,
    };
  });
}
export function describeEvent(event: Event, numeric?: number) {
  if (event.k === "grant") return "发出任期 " + event.e;
  if (event.k === "mark") return "记分牌 " + event.x + " 登记任期 " + event.e;
  if (event.k === "read") return "读取记分牌 " + event.x + " 的分数";
  if (event.k === "restart") return "重启记分牌 " + event.x;
  if (event.k === "write")
    return (
      event.label +
      " → " +
      event.x +
      " · 任期 " +
      event.e +
      " / 顺序 " +
      event.s +
      (event.label !== event.id ? " · 请求编号 " + event.id : "") +
      " · " +
      ("v" in event
        ? "写 " + event.v
        : numeric === undefined
          ? "快照 + " + event.delta
          : "快照 " +
            (numeric - event.delta) +
            " + " +
            event.delta +
            " = " +
            numeric)
    );
  return "";
}
export function goals(
  level: HandoffLevel,
  trace: ReturnType<typeof replay>,
  through: number,
) {
  type Value = number | Outcome;
  const row = trace[through - 1],
    final = through === trace.length,
    executed = trace.slice(0, through);
  const checks: {
    label: string;
    expected: Value;
    actual: Value | undefined;
  }[] = [];
  for (const [id, v] of Object.entries(level.goal.value ?? {})) {
    checks.push({
      label: id + " 最终分数",
      expected: v,
      actual: final ? (id === "X" ? row.x : row.y) : undefined,
    });
  }
  for (const [id, v] of Object.entries(level.goal.read ?? {})) {
    checks.push({
      label: "读到的快照",
      expected: v,
      actual: executed.find((r) => r.event.label === id)?.savedRead,
    });
  }
  for (const [id, v] of Object.entries(level.goal.steps ?? {})) {
    checks.push({
      label: "事件 " + id,
      expected: v,
      actual: executed.find((r) => r.event.label === id)?.result,
    });
  }
  if (level.goal.applied !== undefined)
    checks.push({
      label: "实际写入次数",
      expected: level.goal.applied,
      actual: final ? row.applied : undefined,
    });
  return checks.map((c) => ({
    ...c,
    result:
      c.actual === undefined
        ? "pending"
        : c.actual === c.expected
          ? "pass"
          : "fail",
  }));
}
