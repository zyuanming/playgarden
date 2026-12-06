// SPDX-License-Identifier: GPL-3.0-only
import { photoBookingExpansion } from "./photoBookingExpansion";

export type Final = "commit" | "abort";
export type Action = Final | "wait";
type Status = Final | "prepared" | "rejected";
export type Desk = "camera" | "tripod" | "coordinator";
export type Receipt = {tx:number; kind:"decision";result:Final;source?:Desk} |
  {tx:number; kind:"status";result:"prepared"|"rejected";source:Desk} |
  {tx:number; kind:"yes";source:string};
type Probe = {id: Desk;cost:number;requires?:Desk} & ({resource:1|2;coordinator?:false}|{coordinator:true});
export type World = {states:Status[];outcome:Final};
export type Board = World & {id:number;title:string;tx:number;cap:number;alternate?:World;inbox:Receipt[];probes:Probe[];hint:string;compareNote?:string};

export const deskLabels: Record<Desk,string> = {camera:"相机库",tripod:"三脚架库",coordinator:"协调台日志"};
export const statusLabels: Record<Status,string> = {prepared:"已准备",rejected:"本地拒绝",commit:"全局提交",abort:"全局中止"};
const C = 'commit';
const X = 'abort';
const P = 'prepared';
const N = 'rejected';

const openingBoards: Board[] = [
  {id:1, title:'两本账，合上一页', tx:42, states:[P,P], outcome:C, cap:0,
   inbox:[{tx:42, kind:'decision', result:C}], probes:[],
   hint:'名额库已准备。先读协调者发来的正式决定。'},
  {id:2, title:'相机缺货', tx:43, states:[P,N], outcome:X, cap:0,
   inbox:[{tx:43, kind:'decision', result:X}], probes:[],
   hint:'相机库拒绝后，名额库按同一笔预约的中止决定释放名额。'},
  {id:3, title:'相同的本地票据', tx:44, states:[P,C], outcome:C, cap:0,
   alternate:{states:[P,N], outcome:X}, inbox:[], probes:[],
   hint:'先选按钮，再翻开两条故障回放。名额库眼前都是同一张准备回执。'},
  {id:4, title:'两张同意票', tx:45, states:[P,P], outcome:X, cap:0,
   alternate:{states:[P,P], outcome:C},
   inbox:[{tx:45,kind:'yes',source:'相机库'}], probes:[],
   hint:'两边已准备。另一台机器还可能在收到第二张票之前就超时。'},
  {id:5, title:'相机库先收到', tx:46, states:[P,C], outcome:C, cap:1,
   inbox:[], probes:[{id:'camera',cost:1,resource:1}],
   hint:'协调台失联，但相机库能查到带正式决定来源的终态。'},
  {id:6, title:'重启后揭开日志', tx:47, states:[P,P], outcome:X, cap:2,
   inbox:[], probes:[{id:'camera',cost:1,resource:1},{id:'coordinator',cost:2,coordinator:true}],
   hint:'相机库只有准备回执。协调台恢复后可读到原来的决定。'},
  {id:7, title:'昨天的成功回执', tx:48, states:[P,P], outcome:X, cap:1,
   inbox:[{tx:41,kind:'decision',result:C}],
   probes:[{id:'coordinator',cost:1,coordinator:true}],
   hint:'先比预约编号，再看提交或中止。'},
  {id:8, title:'三张资源票，两张同意', tx:49, states:[P,P,N], outcome:X, cap:1,
   inbox:[{tx:49,kind:'yes',source:'相机库'}],
   probes:[{id:'tripod',cost:1,resource:2},{id:'coordinator',cost:2,coordinator:true}],
   hint:'三脚架未准备便拒绝。名额库按本关的恢复规则保留准备，直到拿到正式决定。'},
  {id:9, title:'三个柜台都在线', tx:50, states:[P,P,C], outcome:C, cap:1,
   inbox:[], probes:[{id:'camera',cost:1,resource:1},{id:'tripod',cost:1,resource:2}],
   hint:'在线只说明能问。三脚架库收到过正式通知。'},
  {id:10, title:'两条路，一格电量', tx:51, states:[P,X], outcome:X, cap:1,
   inbox:[], probes:[{id:'coordinator',cost:2,coordinator:true},{id:'camera',cost:1,resource:1}],
   hint:'相机库的中止记录带有协调台决定。两条路线都能查证，只有一条负担得起。'},
  {id:11, title:'没人收到的决定', tx:52, states:[P,P], outcome:C, cap:2,
   inbox:[], probes:[{id:'camera',cost:1,resource:1},{id:'coordinator',cost:2,coordinator:true}],
   hint:'只要决定已经落盘，恢复后就能把原决定发完。'},
  {id:12, title:'旧单已成，新单悬着', tx:53, states:[P,P,P], outcome:X, cap:2,
   alternate:{states:[P,P,P],outcome:C},
   inbox:[{tx:52,kind:'decision',result:C},{tx:53,kind:'yes',source:'相机库'}],
   probes:[{id:'camera',cost:1,resource:1},{id:'tripod',cost:1,resource:2},
     {id:'coordinator',cost:3,coordinator:true}],
   hint:'先查哪笔预约，再查是准备票还是全局决定，最后看电量。'}
];

export const photoBoards = [...openingBoards, ...photoBookingExpansion];

export function evidence(board:Board,ids:Desk[]){
  const observations=[...board.inbox];
  let cost=0;
  for(const id of ids){
    const desk=board.probes.find(x=>x.id===id);
    if(!desk)throw Error("Unknown query desk");
    cost+=desk.cost;
    const result=desk.coordinator?board.outcome:board.states[desk.resource];
    observations.push(result==="commit"||result==="abort"?
      {tx:board.tx,kind:"decision",result,source:id}:{tx:board.tx,kind:"status",result,source:id});
  }
  const proof=observations.find((r):r is Extract<Receipt,{kind:"decision"}>=>r.tx===board.tx&&r.kind==="decision");
  return {observations,cost,proof};
}
export function queryReadiness(route: Desk[], probe: Probe, remaining: number) {
  if (route.includes(probe.id)) return "done";
  if (probe.requires && !route.includes(probe.requires)) return "needs-index";
  return probe.cost <= remaining ? "available" : "insufficient";
}

export function isValidRoute(board: Board, candidate: unknown): candidate is Desk[] {
  if (!Array.isArray(candidate)) return false;
  const prior: Desk[] = [];
  let remaining = board.cap;
  for (const id of candidate) {
    const probe = board.probes.find(p => p.id === id);
    if (!probe || queryReadiness(prior, probe, remaining) !== "available") return false;
    prior.push(probe.id);
    remaining -= probe.cost;
  }
  return true;
}

function cheapestProof(board: Board, route: Desk[] = [], cost = 0): number {
  if (evidence(board,route).proof) return cost;
  let best = Infinity;
  for (const p of board.probes) {
    if (queryReadiness(route, p, board.cap - cost) === "available" && cost + p.cost < best)
      best = Math.min(best, cheapestProof(board, [...route, p.id], cost + p.cost));
  }
  return best;
}

export function grade(board:Board,route:Desk[],action:Action){
  if (!isValidRoute(board, route)) return {pass:false,message:"这条查询路线无法完成。请检查索引和电量。"};
  const {cost,proof}=evidence(board,route);
  const optimal=cheapestProof(board);
  if(!proof&&action!=="wait")return {pass:false,message:"没有本单的正式决定，不能确认或取消。"};
  if(proof&&action!==proof.result)return {pass:false,message:"已有本单的正式决定，应按回执办理。"};
  if(action==="wait"&&Number.isFinite(optimal))return {pass:false,message:board.id<=12?"电量够查到正式决定，再查一处就能办完。":"还有一条预算内的路线能查到本单的正式决定。"};
  if(cost!==(Number.isFinite(optimal)?optimal:0))return {pass:false,message:"这个操作安全，但有更省电的方案。撤销查询再试。"};
  return {pass:true,message:action==="wait"?"正确：保留座位和准备回执，等能查到本单决定。":
    action==="commit"?"正确：按本单的正式提交回执确认预约。":"正确：按本单的正式中止回执取消预约。"};
}
