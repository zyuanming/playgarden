// SPDX-License-Identifier: GPL-3.0-only
export type SignalAction = "keep" | "resend" | number;

export type SignalBoard = {
  readonly id: string;
  readonly title: string;
  readonly frames: readonly string[];
};

export const parityGroups = [
  {label: "校验 1", positions: [1, 3, 5, 7], weight: 1},
  {label: "校验 2", positions: [2, 3, 6, 7], weight: 2},
  {label: "校验 4", positions: [4, 5, 6, 7], weight: 4},
  {label: "总校验", positions: [1, 2, 3, 4, 5, 6, 7, 8], weight: 0},
] as const;

export function inspectSignal(frame: string) {
  const counts = parityGroups.map(g => g.positions.filter(p => frame[p - 1] === "1").length);
  const position = parityGroups.reduce((sum, g, i) => sum + (counts[i] % 2) * g.weight, 0);
  const totalOdd = counts[3] % 2 === 1;
  const action: SignalAction = totalOdd ? position || 8 : position ? "resend" : "keep";
  const output = action === "resend" ? null : [...frame].map((bit, i) =>
    action === i + 1 ? (bit === "1" ? "0" : "1") : bit).join("");
  const payload = output === null ? null : [3, 5, 6, 7].map(p => output[p - 1]).join("");
  return {counts, position, action, output, payload};
}
