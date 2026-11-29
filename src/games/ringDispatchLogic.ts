// SPDX-License-Identifier: GPL-3.0-only
export type Owner = "A" | "B" | "C" | "D";
export type Marker = {readonly at:number;readonly owner:Owner};
export type Proposal = {readonly add:readonly number[]} | {readonly remove:Owner};
export type DispatchBoard = {
  readonly id:string;readonly title:string;readonly ring:readonly Marker[];
  readonly keys:readonly number[];readonly choices:readonly Proposal[];
  readonly goal:{readonly moved:number;readonly witness?:{readonly key:number;readonly owner:Owner};readonly maxLoad?:number};
};
export const clockwise = (from:number,to:number)=>(to-from+100)%100;
const sorted = (markers:readonly Marker[])=>[...markers].sort((a,b)=>a.at-b.at);
const successor = (markers:readonly Marker[],key:number)=>markers.find(m=>m.at>=key)??markers[0];
export function dispatch(board:DispatchBoard,choice?:Proposal){
  const before=sorted(board.ring);
  const markers=!choice?before:sorted("add" in choice?
    [...before,...choice.add.map(at=>({at,owner:"D" as const}))]:
    before.filter(m=>!("remove" in choice)||m.owner!==choice.remove));
  const physical:Partial<Record<Owner,number>>={};
  const markerLoad:Record<number,number>={};
  for(const {owner,at} of markers){physical[owner]=0;markerLoad[at]=0;}
  const rows=board.keys.map(key=>{
    const old=successor(before,key), next=successor(markers,key);
    physical[next.owner]=(physical[next.owner]??0)+1;
    markerLoad[next.at]++;
    return {key,old,next,moved:old.owner!==next.owner};
  });
  return {markers,rows,physical,markerLoad,moved:rows.filter(row=>row.moved).length,
    max:Math.max(...Object.values(physical)),witness:rows.find(r=>r.key===board.goal.witness?.key)?.next.owner};
}
