// SPDX-License-Identifier: GPL-3.0-only
export type State=0|1;
export type Rule={direction:"high"|"low";off:number;on:number;initial:State;samples:number};
export type Log={readings:number[];required:string};
type Base={id:number;title:string;hint:string};
export type Board=Base&(
  {kind:"trace";rule:Rule;readings:number[];cards:string[]}
  |{kind:"missing";rule:Rule;suffix:number[];required:string;cards:number[]}
  |{kind:"cases";cards:Rule[];logs:Log[]}
);
export const measure=(value:number)=>(value/10).toFixed(1);
export const word=(rule:Rule,state:State)=>rule.direction==="low"?state?"显示":"隐藏":state?"开":"关";
export function replay(rule:Rule,readings:number[]){
  let state:State=rule.initial,run=0;
  return readings.map(value=>{
    const before=state,previous=run;
    const requests=rule.direction==="high"
      ?state===1?value<=rule.off:value>=rule.on
      :state===1?value>=rule.off:value<=rule.on;
    run=requests?run+1:0;
    const count=run, switched=run===rule.samples;
    if(switched){state=state===0?1:0;run=0;}
    return {value,state,before,requests,count,switched,cleared:!requests&&previous>0};
  });
}
export function audit(rule:Rule,log:Log){
  const ticks=replay(rule,log.readings);
  const miss=ticks.findIndex((row,i)=>log.required[i]!=="?"&&log.required[i]!==String(row.state));
  return {ticks,miss,pass:miss===-1};
}
export function candidate(board:Board,index:number){
  const rule=board.kind==="cases"?board.cards[index]:board.rule;
  const logs=board.kind==="cases"?board.logs:board.kind==="trace"?[
    {readings:board.readings,required:board.cards[index]},
  ]:[{readings:[board.cards[index],...board.suffix],required:board.required}];
  const reports=logs.map(log=>audit(rule,log));
  return {rule,logs,reports,pass:reports.every(r=>r.pass)};
}
