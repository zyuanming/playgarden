// SPDX-License-Identifier: GPL-3.0-only
export type ClockBoard = {id:string;title:string;window:readonly [number,number];faults:0|1;dials:readonly (readonly [number,number])[]};
export const dialLabels = ["甲","乙","丙","丁"] as const;
export function parseTime(value:string,[start,end]:ClockBoard["window"]) {
  if(!/^\d+$/.test(value.trim())) return null;
  const time=Number(value);
  return Number.isSafeInteger(time)&&time>=start&&time<=end?time:null;
}
export function compareReadings(board:ClockBoard,t:number) {
  return board.dials.map(([period,record])=>({period,record,actual:t%period,match:t%period===record}));
}
export function matchingNeighbor(window:ClockBoard["window"],period:number,record:number,t:number,direction:-1|1) {
  const [start,end]=window;
  const diff=(t-record+period)%period;
  const next=t+(direction===1?(period-diff):-(diff||period));
  return next>=start&&next<=end?next:null;
}
