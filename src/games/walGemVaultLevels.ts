// SPDX-License-Identifier: GPL-3.0-only
import { expansionBoards, expansionLedgers } from "./walGemVaultExpansion";

export type Page = "A" | "B";
export type Disk = Record<Page, number>;
type LogRow = {tx:number;page?:never;old?:never;next?:never} | {tx:number;page:Page;old:number;next:number};
type Target = { issued?:number;prefix?:number;pageVersion?:Partial<Disk>;disk?:Disk;ack?:number[];recovered?:Disk };
export type Method = "history" | "redoOnly" | "wrongUndoOrder" | "undoFirst" | "committedOnly" | "reverseRedo" | "skipB" | "delta";
export type Ledger = {initial:Disk;log:LogRow[]};
export type Board = {id:number;title:string;setup:string;ledger?:number;hint?:string} & (
  {mode:"timing";cards:string[];goal:Target} |
  {mode:"recovery";cards:Method[];target:Disk;mid?:{at:number;disk:Disk};restart?:boolean;compare?:{setup:string;target:Disk;stepCount:number}}
);
export const methods: Record<Method,string> = {
  history:"顺序重做，再倒序撤销未提交项", redoOnly:"只顺序重做，不撤销", wrongUndoOrder:"顺序重做，再顺序撤销未提交项",
  undoFirst:"先撤销未提交项，再重做全部", committedOnly:"只重做已提交项", reverseRedo:"倒着重做全部",
  skipB:"只重做 A 页", delta:"对当前值重复加减差额",
};
export const initial: Disk = {A:100,B:40};
export const log: LogRow[] = [
 {tx:1,page:"A",old:100,next:70},{tx:1,page:"B",old:40,next:70},{tx:1},
 {tx:2,page:"A",old:70,next:80},{tx:2,page:"B",old:70,next:60},{tx:2},
 {tx:3,page:"A",old:80,next:75},{tx:3,page:"A",old:75,next:68},{tx:3,page:"B",old:60,next:72},{tx:3}
];
const preCommit="r1 r2 r3", previous=preCommit+" f3";
const openingBoards: Board[] = [
 {id:1,title:"少了三十颗",mode:"timing",setup:"r1",goal:{issued:1,pageVersion:{A:1}},cards:["pA","f1 pA","f1","r2 f2"]},
 {id:2,title:"要先落稳哪一条",mode:"timing",setup:"r1 r2 f1",goal:{issued:2,pageVersion:{B:2}},cards:["pB","f2","f2 pB","pA"]},
 {id:3,title:"成功提示亮早了",mode:"timing",setup:preCommit,goal:{ack:[1],disk:{A:100,B:40}},cards:["a1 f3","f2 a1","f3 a1","f3 pA a1"]},
 {id:4,title:"成功时两页还是旧的",mode:"timing",setup:previous,goal:{ack:[1],disk:{A:100,B:40},recovered:{A:70,B:70}},cards:["pA a1","a1","pB a1",""]},
 {id:5,title:"只补第二页的凭据",mode:"timing",setup:previous+" r4 r5 f4 pA",goal:{prefix:5,pageVersion:{A:4,B:5},recovered:{A:70,B:70}},cards:["pB f5","f5 pB","f5","f5 r6 f6 pB"]},
 {id:6,title:"没有回执，账已经改了",mode:"timing",setup:previous+" r4 r5 f5 pA r6",goal:{prefix:6,ack:[],disk:{A:80,B:40},recovered:{A:80,B:60}},cards:["f6 a2","f6 pB","f6",""]},
 {id:7,title:"一页超前，一页落后",mode:"recovery",setup:previous+" r4 r5 f5 pA",target:{A:70,B:70},cards:["redoOnly","delta","history","undoFirst"]},
 {id:8,title:"同一页改了两次",mode:"recovery",setup:previous+" r4 r5 r6 f6 r7 r8 f8 pA",target:{A:80,B:60},cards:["wrongUndoOrder","history","redoOnly","undoFirst"]},
 {id:9,title:"重启的时候又断电",mode:"recovery",setup:previous+" r4 r5 f5 pA",target:{A:70,B:70},mid:{at:4,disk:{A:80,B:60}},restart:true,cards:["committedOnly","redoOnly","undoFirst","history"]},
 {id:10,title:"把值设回去",mode:"recovery",setup:previous+" r4 r5 r6 f6 pA",target:{A:80,B:60},mid:{at:2,disk:{A:70,B:70}},restart:true,cards:["delta","history","reverseRedo","skipB"]},
 {id:11,title:"落稳的第六条",mode:"recovery",setup:previous+" r4 r5 f5 pA r6 f6",target:{A:80,B:60},compare:{setup:previous+" r4 r5 f5 pA",target:{A:70,B:70},stepCount:6},cards:["committedOnly","reverseRedo","history","redoOnly"]},
 {id:12,title:"宝石仓库终检",mode:"recovery",setup:previous+" r4 r5 r6 f6 a2 r7 f7 pA r8 r9 f9 pB r10",target:{A:80,B:60},mid:{at:7,disk:{A:68,B:72}},restart:true,cards:["redoOnly","wrongUndoOrder","history","committedOnly"]}
];

export const boards: Board[] = [...openingBoards, ...expansionBoards];
const defaultLedger: Ledger = {initial,log};
export const ledgerFor = (b:Board): Ledger => b.ledger === undefined ? defaultLedger : expansionLedgers[b.ledger] ?? defaultLedger;

export const hints = [
  "盯住第 1 条：A 页可以先落稳，但解释 A 改动的凭据要更早落稳。",
  "日志落稳到第 1 条，只能解释 A；写 B 要等第 2 条。",
  "在第 3 条落稳前按下断电。后面补做一次同步，救不回已经说过的承诺。",
  "允许先答复，再写两张页。试试马上断电，看看两张旧页怎样补齐。",
  "先让第 5 条落稳。T2 仍没有提交，所以盘上即使已经是 80／60，恢复也回到 70／70。",
  "把第 6 条落稳，在回执之前断电。同一对持久页，最后结果已经不同。",
  "盘上的 80／40 只是故障现场。先顺序重放完整的持久记录，再撤销没有提交的尾部。",
  "A 先从 80 变 75，再变 68。想回到 80，应该先撤掉哪一笔？",
  "第 4 步会把 B 写成 60。此时断电，从原日志重跑，最后仍要回到 70／70。",
  "把 A 设为 70，与在 A 现值上再减 30，会给下一次开机留下不同的数字。",
  "两台机器的页都是 80／40。先核对第 6 条有没有落稳，再看日志回放究竟有没有撤销步骤。",
  "写到第 9 条已经落稳，但第 10 条提交还在内存。第 7 步后二次断电，仍要撤掉 T3 的三次修改。"
];
export const sameDisk=(a:Disk|undefined,b:Disk)=>a?.A===b.A&&a?.B===b.B;
type Change = Extract<LogRow,{page:Page}>;
type Action = [Change, "redo"|"undo"|"deltaRedo"|"deltaUndo"];
export function recover(disk:Disk,prefix:number,card:Method="history",ledger:Ledger=defaultLedger) {
  const {log}=ledger;
  const rows=log.slice(0,prefix);
  const commits=new Set(rows.filter(r=>!r.page).map(r=>r.tx));
  const changes=rows.filter((r):r is Change=>!!r.page);
  const pending=changes.filter(r=>!commits.has(r.tx));
  const redo=(xs:Change[],op:Action[1]="redo"):Action[]=>xs.map(r=>[r,op]);
  const reversed=[...pending].reverse();
  let actions: Action[];
  switch(card){
    case "history": actions=[...redo(changes),...redo(reversed,"undo")];break;
    case "redoOnly": actions=redo(changes);break;
    case "wrongUndoOrder": actions=[...redo(changes),...redo(pending,"undo")];break;
    case "undoFirst": actions=[...redo(reversed,"undo"),...redo(changes)];break;
    case "committedOnly": actions=redo(changes.filter(r=>commits.has(r.tx)));break;
    case "reverseRedo": actions=redo([...changes].reverse());break;
    case "skipB": actions=redo(changes.filter(r=>r.page==="A"));break;
    case "delta": actions=[...redo(changes,"deltaRedo"),...redo(reversed,"deltaUndo")];break;
  }
  const end={...disk};
  const trace=actions.map(([r,method])=>{
    const previousValue=end[r.page];
    end[r.page]=method==="redo"?r.next:method==="undo"?r.old:previousValue+(method==="deltaRedo"?r.next-r.old:r.old-r.next);
    return {record:log.indexOf(r)+1,method,page:r.page,disk:{...end},previousValue};
  });
  return {trace,end};
}
type Violation = "page-before-log" | "reply-before-commit";
export type Snapshot = {token:string;issued:number;prefix:number;disk:Disk;pageVersion:Disk;ack:number[];violations:Violation[]};
export const opening: Snapshot = {token:"",issued:0,prefix:0,disk:initial,pageVersion:{A:0,B:0},ack:[],violations:[]};
export const split=(p:string)=>p.trim().split(/\s+/).filter(Boolean);
export function run(program:string,ledger:Ledger=defaultLedger):Snapshot[] {
  const {initial,log}=ledger;
  let issued=0,prefix=0;
  const disk={...initial},pageVersion:Disk={A:0,B:0},ack:number[]=[],violations:Violation[]=[];
  const rows=split(program).map(token=>{
    const [kind,piece]=[token[0],token.slice(1)], n=Number(piece);
    switch(kind) {
      case "r": {
        const row=log[n-1];
        if(!row||n!==issued+1||(row.tx>1&&log[n-2].tx!==row.tx&&prefix<n-1)) throw Error("Invalid issued record: "+token);
        issued=n;break;
      }
      case "f": if(n<=prefix||n>issued)throw Error("Invalid prefix: "+token);prefix=n;break;
      case "p": {
        if(piece!=="A"&&piece!=="B")throw Error("Invalid page: "+token);
        let j=issued-1;
        while(j>=0&&log[j].page!==piece)j--;
        const row=log[j];
        if(!row?.page)throw Error("No issued page: "+token);
        if(j+1>prefix)violations.push("page-before-log");
        disk[piece]=row.next;pageVersion[piece]=j+1;break;
      }
      case "a": {
        const j=log.findIndex(r=>r.tx===n&&!r.page);
        if(j<0||ack.includes(n))throw Error("Invalid receipt: "+token);
        if(j+1>prefix)violations.push("reply-before-commit");
        ack.push(n);break;
      }
      default:throw Error("Invalid action: "+token);
    }
    return {token,issued,prefix,disk:{...disk},pageVersion:{...pageVersion},ack:[...ack],violations:[...violations]};
  });
  return [{...opening,disk:initial},...rows];
}
const pageText=(d:Partial<Disk>)=>(["A","B"] as const).filter(p=>d[p]!==undefined).map(p=>p+" "+d[p]).join(" / ");
export const balances=pageText;
export const violationsLabel:Record<Violation,string>={"page-before-log":"先写页，所需日志还没落稳","reply-before-commit":"先报成功，提交还没落稳"};
export function timingChecks(s:Snapshot,goal:Target,ledger:Ledger=defaultLedger) {
  const out=[{label:"整个过程始终安全",want:"不提前写盘或报成功",got:s.violations.map(v=>violationsLabel[v]).join("；")||"无违规",pass:s.violations.length===0}];
  if(goal.issued!==undefined)out.push({label:"已写入日志",want:"#"+goal.issued,got:"#"+s.issued,pass:s.issued===goal.issued});
  if(goal.prefix!==undefined)out.push({label:"日志落稳到",want:"#"+goal.prefix,got:"#"+s.prefix,pass:s.prefix===goal.prefix});
  if(goal.pageVersion)out.push({label:"页对应的修改编号",want:pageText(goal.pageVersion),got:pageText(goal.pageVersion.A===undefined?{B:s.pageVersion.B}:goal.pageVersion.B===undefined?{A:s.pageVersion.A}:s.pageVersion),pass:(["A","B"] as const).every(p=>goal.pageVersion?.[p]===undefined||goal.pageVersion[p]===s.pageVersion[p])});
  if(goal.disk)out.push({label:"断电前盘上余额",want:pageText(goal.disk),got:pageText(s.disk),pass:sameDisk(s.disk,goal.disk)});
  if(goal.ack)out.push({label:"已发成功回执",want:goal.ack.length?goal.ack.map(n=>"T"+n).join(" / "):"无",got:s.ack.length?s.ack.map(n=>"T"+n).join(" / "):"无",pass:s.ack.join()===goal.ack.join()});
  if(goal.recovered){const after=recover(s.disk,s.prefix,"history",ledger).end;out.push({label:"重启后余额",want:pageText(goal.recovered),got:pageText(after),pass:sameDisk(after,goal.recovered)});}
  return out;
}
export function actionName(t:string){
 const n=t.slice(1);
 switch(t[0]) {
  case "r":return "记下 #"+n;
  case "f":return "同步到 #"+n;
  case "p":return n+" 页落盘";
  case "a":return "发 T"+n+" 成功回执";
  default:return "起点";
 }
}
