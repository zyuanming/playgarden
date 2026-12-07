// SPDX-License-Identifier: GPL-3.0-only
type Base={title:string;prompt:string;width:number};
export type History={steps:number[];sampled:number[];flip?:[number,number];heads?:number[]};
export type Boundary=Base&{kind:"boundary";disk:number[];edge:[number,number];mask?:number;cards:(number|number[])[]};
export type Disk=Base&{kind:"disk";slots:number;circular:boolean;required?:[number,number];cards:number[][]};
export type Trace=Base&{kind:"trace";disk:number[];expected:number[];heads?:number[];cards:History[]};
export type Evidence=Base&{kind:"evidence";disk:number[];expected:number[];histories:History[];cards:number[][]};
export type GrayBoard=Boundary|Disk|Trace|Evidence;

export const bits=(word:number,width:number)=>word.toString(2).padStart(width,"0");
export const equals=(a:number[],b:number[])=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export const trackNames=(w:number)=>w===3?["高位","中位","低位"]:Array.from({length:w},(_,i)=>"读头 "+(i+1));
export const trackBit=(width:number,index:number)=>1<<(width-index-1);
const readBoundary=(a:number,b:number,mask:number)=>(a&~mask)|(b&mask);
export function readEdge(b:Boundary){
  const [from,to]=b.edge,[left,right]=b.edge.map(i=>b.disk[i]);
  const heads=b.mask===undefined?null:trackNames(b.width).map((name,i)=>{
    const flag=trackBit(b.width,i),sector=(b.mask!&flag)?to:from;
    return {name,sector,bit:b.disk[sector]&flag?1:0};
  });
  const word=b.mask===undefined?null:readBoundary(left,right,b.mask);
  const words=new Set(Array.from({length:2**b.width},(_,m)=>readBoundary(left,right,m)));
  const possible=b.disk.flatMap((label,i)=>words.has(label)?[i]:[]);
  return {heads,word,display:word===null?null:b.disk.indexOf(word),possible,words:[...words].sort((a,b)=>a-b)};
}

export function inspectDisk(b:Disk,card:number[]){
  const seen=new Set<number>(), duplicates=new Set<number>();
  for(const word of card){if(seen.has(word))duplicates.add(word);seen.add(word);}
  const validWords=card.every(w=>Number.isInteger(w)&&w>=0&&w<2**b.width);
  const jumps=card.slice(0,b.circular?card.length:Math.max(0,card.length-1)).map((from,i)=>{
    const to=card[(i+1)%card.length],count=bits(from^to,b.width).split("1").length-1;
    return {i,from,to,count,seam:i===card.length-1};
  });
  const sizeOK=card.length===b.slots;
  const display=b.required?card.indexOf(b.required[0]):null;
  const mapOK=!b.required||display===b.required[1];
  return {jumps,sizeOK,duplicates:[...duplicates],display,mapOK,pass:sizeOK&&duplicates.size===0&&validWords&&mapOK&&jumps.every(j=>j.count===1)};
}

export function replay(board:Trace|Evidence,h:History){
  return h.steps.map((sector,tick)=>{
    const tracks=h.heads??Array<number>(board.width).fill(sector);
    const raw=tracks.reduce((word,s,i)=>word|(board.disk[s]&trackBit(board.width,i)),0);
    const mask=h.flip?.[0]===tick?h.flip[1]:0;
    return {tick,sector,tracks,word:raw^mask,mask,sampled:h.sampled.includes(tick)};
  });
}
export const sampledWords=(board:Trace|Evidence,h:History)=>replay(board,h).flatMap(row=>row.sampled?[row.word]:[]);
export const matchingHistories=(board:Evidence)=>board.histories.flatMap((h,i)=>equals(sampledWords(board,h),board.expected)?[i]:[]);

export function passes(board:GrayBoard,idx:number):boolean{
  switch(board.kind){
    case "boundary":{
      const c=board.cards[idx],read=readEdge(board);
      return typeof c==="number"?read.display===c:equals(c,read.possible);
    }
    case "disk":return inspectDisk(board,board.cards[idx]).pass;
    case "trace":{
      const c=board.cards[idx];
      return equals(sampledWords(board,c),board.expected)&&(!board.heads||!!c.heads&&equals(c.heads,board.heads));
    }
    case "evidence":return equals(board.cards[idx],matchingHistories(board));
  }
}
