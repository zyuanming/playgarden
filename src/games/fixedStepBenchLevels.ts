// SPDX-License-Identifier: GPL-3.0-only
export type Field = "moved" | "ticks" | "carry" | "image";
type Goal = [
  slot: number,
  field: Field,
  operator: "=" | "<=" | ">=",
  value: number | null,
];
export type Bench = {
  id: number;
  title: string;
  hint: string;
  frames: number[];
  caps: number[];
  fixed?: Partial<Record<number, number>>;
  goals: Goal[];
};
export const benches: Bench[] = [
  {
    id: 1,
    title: "带上剩余毫秒",
    hint: "第一格的 6 毫秒不够跑一步，会留进第二格。第二格之后要剩 9 毫秒。",
    frames: [6, 13, 8, 23],
    caps: [6, 6, 6, 6],
    fixed: { "1": 6, "4": 23 },
    goals: [
      [2, "ticks", "=", 1],
      [2, "carry", "=", 9],
    ],
  },
  {
    id: 2,
    title: "两张小卡",
    hint: "前两张加起来要是 12 毫秒。把 14 毫秒留到最后。",
    frames: [5, 7, 14],
    caps: [6, 6, 6],
    goals: [
      [1, "moved", "=", 0],
      [2, "carry", "=", 2],
      [3, "moved", "=", 1],
    ],
  },
  {
    id: 3,
    title: "一帧两步",
    hint: "第二格一次要完成两步，先让前两张的合计跨过 20 毫秒。",
    frames: [4, 9, 16, 21],
    caps: [6, 6, 6, 6],
    goals: [
      [1, "ticks", "=", 0],
      [2, "moved", "=", 2],
      [3, "carry", "=", 9],
    ],
  },
  {
    id: 4,
    title: "相机看见哪一刻",
    hint: "第二帧要落在第 9 刻度，第三帧要落在第 17 刻度。看看前两张合计多少毫秒。",
    frames: [6, 13, 8, 23],
    caps: [6, 6, 6, 6],
    goals: [
      [2, "image", "=", 9],
      [3, "image", "=", 17],
      [4, "ticks", "=", 5],
    ],
  },
  {
    id: 5,
    title: "先积压再追上",
    hint: "第一格只能跑一步。要欠 15 毫秒，先放 25；下一格只再补一点时间。",
    frames: [25, 4, 8, 13],
    caps: [1, 1, 2, 2],
    goals: [
      [1, "carry", "=", 15],
      [2, "image", "=", 19],
      [4, "carry", "=", 0],
    ],
  },
  {
    id: 6,
    title: "同读数，不同后续",
    hint: "第二帧想读到第 18 刻度，前两张合起来要是 28 毫秒。最后一格有三步额度。",
    frames: [3, 11, 17, 29],
    caps: [1, 1, 1, 3],
    goals: [
      [2, "image", "=", 18],
      [3, "carry", "<=", 9],
      [4, "ticks", "=", 6],
    ],
  },
  {
    id: 7,
    title: "零步额度",
    hint: "第三格额度为零，把 20 毫秒留到这一刻积压。之后的 0 毫秒格也会消化旧欠账。",
    frames: [0, 6, 14, 20, 30],
    caps: [1, 2, 0, 2, 3],
    goals: [
      [1, "ticks", "=", 1],
      [3, "carry", "=", 20],
      [4, "image", "=", 30],
      [5, "carry", "=", 0],
    ],
  },
  {
    id: 8,
    title: "两张一样的卡",
    hint: "两张 5 毫秒一样。先把它们配成一步，再看哪张能拍到第 12 刻度。",
    frames: [5, 5, 12, 18, 30],
    caps: [1, 1, 1, 2, 3],
    goals: [
      [2, "carry", "=", 0],
      [3, "image", "=", 12],
      [4, "moved", "=", 2],
      [5, "carry", "=", 0],
    ],
  },
  {
    id: 9,
    title: "高峰插在中段",
    hint: "首格要欠一整步，第二格却只欠 7 毫秒。先锁住这两格，再看第三格能消化多少。",
    frames: [6, 10, 13, 21, 30],
    caps: [1, 1, 2, 1, 3],
    goals: [
      [1, "image", "=", null],
      [2, "carry", "=", 7],
      [3, "carry", "<=", 9],
      [4, "moved", "=", 1],
      [5, "carry", "=", 0],
    ],
  },
  {
    id: 10,
    title: "有意卡一下",
    hint: "零毫秒卡也可能帮你追上。第 4 格要保留至少一步欠账，最后要清零。",
    frames: [0, 8, 12, 23, 27],
    caps: [1, 1, 2, 1, 3],
    goals: [
      [1, "ticks", "=", 0],
      [2, "image", "=", null],
      [3, "carry", "=", 5],
      [4, "carry", ">=", 10],
      [5, "carry", "=", 0],
    ],
  },
  {
    id: 11,
    title: "中段失去预算",
    hint: "第二格没有额度。第三格若拍到第 19 刻度，前三张合计一定是 29 毫秒。",
    frames: [3, 6, 10, 17, 20, 24],
    caps: [1, 0, 2, 1, 2, 3],
    goals: [
      [2, "image", "=", null],
      [3, "image", "=", 19],
      [4, "ticks", "=", 3],
      [5, "carry", "<=", 9],
      [6, "carry", "=", 0],
    ],
  },
  {
    id: 12,
    title: "完整调试单",
    hint: "要先保住启动帧和第三帧，再让第五帧积压一整步以上。最后一格必须结清。",
    frames: [0, 6, 11, 18, 25, 30],
    caps: [1, 2, 0, 3, 1, 3],
    goals: [
      [1, "ticks", "=", 0],
      [3, "carry", "<=", 9],
      [5, "image", "=", null],
      [6, "carry", "=", 0],
    ],
  },
];
export const benchCount = benches.length;
export const fieldLabel: Record<Field, string> = {
  moved: "本帧步数",
  ticks: "累计步数",
  carry: "剩余时间",
  image: "画面刻度",
};
export function readout(field: Field, v: number | null) {
  return v === null
    ? "积压，无插值"
    : field === "carry"
      ? v + " ms"
      : String(v);
}
export function run(frames: number[], caps: number[]) {
  let remaining = 0,
    ticks = 0,
    elapsed = 0;
  return frames.map((ms, i) => {
    elapsed += ms;
    remaining += ms;
    const moved = Math.min(caps[i], Math.floor(remaining / 10));
    remaining -= 10 * moved;
    ticks += moved;
    return {
      moved,
      ticks,
      carry: remaining,
      elapsed,
      image:
        remaining >= 10 ? null : ticks === 0 ? 0 : 10 * (ticks - 1) + remaining,
    };
  });
}
export function passesGoal(goal: Goal, actual: number | null) {
  const [, , operator, target] = goal;
  if (operator === "=") return actual === target;
  if (actual === null || target === null) return false;
  return operator === "<=" ? actual <= target : actual >= target;
}
export function initial(bench: Bench) {
  const spare = [...bench.frames];
  for (const v of Object.values(bench.fixed ?? {})) {
    if (v !== undefined) spare.splice(spare.indexOf(v), 1);
  }
  spare.reverse();
  return bench.frames.map((_, i) => bench.fixed?.[i + 1] ?? spare.shift()!);
}
export function isValidOrder(bench: Bench, value: unknown): value is number[] {
  const inventory = [...bench.frames].sort((a, b) => a - b);
  return (
    Array.isArray(value) &&
    value.length === bench.frames.length &&
    value.every(
      (ms, i) =>
        Number.isInteger(ms) &&
        (bench.fixed?.[i + 1] === undefined || ms === bench.fixed[i + 1]),
    ) &&
    [...value].sort((a, b) => a - b).every((v, i) => v === inventory[i])
  );
}
