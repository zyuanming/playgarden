// SPDX-License-Identifier: GPL-3.0-only
export type Edit = {stall:number;delta:number};
export type Plan = {writes:number[][];read:number[];subtract:number[];stall:number|null};
export type Board = {id:number;title:string;values:number[];goal:{prefix?:number;range?:[number,number];edits?:Edit[];ticket?:number};cards:Plan[];hint:string};
export const span = (id:number) => [id-(id&-id)+1,id] as const;
export const sameSet = (a:number[],b:number[]) => a.length===b.length && new Set(a).size===a.length && a.every(id=>b.includes(id));
export const cover = (ids:number[],n:number) => Array.from({length:n},(_,i)=>ids.filter(id=>id>0&&id<=n&&span(id)[0]<=i+1&&i+1<=id).length);
const cellsFor = (values:number[]) => [0,...values.map((_,i)=>values.slice(span(i+1)[0]-1,i+1).reduce((a,b)=>a+b,0))];

export function inspectPlan(board:Board,plan:Plan) {
  const {edits=[],range,prefix,ticket}=board.goal;
  const n=board.values.length, values=[...board.values], cells=cellsFor(values);
  const opening=[...cells], recorded=[opening];
  const writeChecks=edits.map((e,i)=>{
    const required:number[]=[];
    for(let j=e.stall;j<=n;j+=j&-j)required.push(j);
    const ids=plan.writes[i]??[];
    values[e.stall-1]+=e.delta;
    for(const id of ids)if(id>=1&&id<=n)cells[id]+=e.delta;
    recorded.push([...cells]);
    return {ok:sameSet(ids,required),missing:required.filter(id=>!ids.includes(id)),extra:ids.filter(id=>!required.includes(id))};
  });
  // For paired edits, show missed writes and shared cells as separate histories.
  const writeTrace=edits.length===2?Array.from({length:n},(_,i)=>i+1).flatMap(id=>{
    const [from,to]=span(id);
    const applies=edits.map(edit=>from<=edit.stall&&edit.stall<=to);
    const actual=recorded.map(row=>row[id]), expected=[opening[id]];
    for(const [i,edit] of edits.entries())expected.push(expected[i]+(applies[i]?edit.delta:0));
    const mismatch=actual.some((value,i)=>value!==expected[i]);
    return mismatch||applies.every(Boolean)?[{id,actual,expected,mismatch}]:[];
  }).sort((a,b)=>Number(b.mismatch)-Number(a.mismatch)||a.id-b.id):[];
  const right=cover(plan.read,n), left=cover(plan.subtract,n);
  const end=range?.[1]??prefix??0, before=range?range[0]-1:0;
  const exact=(ids:number[],counts:number[],upto:number)=>ids.every(id=>id>=1&&id<=n)&&counts.every((c,i)=>c===(i<upto?1:0));
  const readOk=exact(plan.read,right,end), subtractOk=exact(plan.subtract,left,before);
  const sum=(ids:number[])=>ids.some(id=>id<1||id>n)?null:ids.reduce((v,id)=>v+cells[id],0);
  const positive=sum(plan.read), negative=sum(plan.subtract);
  const total=positive===null||negative===null?null:positive-negative;
  const writesOk=plan.writes.length===edits.length&&writeChecks.every(c=>c.ok);
  let resolved:number|null=null;
  const visits:{id:number;through:number;skip:boolean}[]=[];
  const spans:{stall:number;lo:number;hi:number}[]=[];
  if(ticket!==undefined&&writesOk){
    let pass=0, pos=0, step=1;
    while(step*2<=n)step*=2;
    for(;step>=1;step/=2){
      const id=pos+step;
      if(id>n)continue;
      const through=pass+cells[id], skip=through<=ticket;
      visits.push({id,through,skip});
      if(skip){pos=id;pass=through;}
    }
    if(ticket>=0&&pos<n)resolved=pos+1;
    let start=0;
    values.forEach((count,i)=>{spans.push({stall:i+1,lo:start,hi:start+count});start+=count;});
  }
  const ticketOk=ticket===undefined?plan.stall===null:writesOk&&resolved!==null&&resolved===plan.stall;
  return {writesOk,writeChecks,writeTrace,readOk,subtractOk,ticketOk,total,positive,negative,right,left,resolved,visits,spans,pass:writesOk&&readOk&&subtractOk&&ticketOk};
}
