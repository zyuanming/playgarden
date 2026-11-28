// SPDX-License-Identifier: GPL-3.0-only
export type TapeBoard={id:string;title:string;source:string;target:string;costs:readonly [number,number,number,number|null];budget:number};
export const names={K:"保留",I:"插入",D:"删除",R:"替换",S:"交换"} as const;
export type Op=keyof typeof names;
export type Cursor={i:number;j:number};
export type Step={op:Op;read:string;print:string;i:number;j:number;cost:number};
export function steps(board:TapeBoard,{i,j}:Cursor):Step[]{
  const read=board.source[i],print=board.target[j],r2=board.source[i+1],p2=board.target[j+1];
  const [insertion,deletion,replacement,swap]=board.costs;
  const result:Step[]=[];
  if(read&&print&&read===print) result.push({op:"K",i:i+1,j:j+1,read,print,cost:0});
  if(print) result.push({op:"I",i,j:j+1,read:"",print,cost:insertion});
  if(read) result.push({op:"D",i:i+1,j,read,print:"",cost:deletion});
  if(read&&print&&read!==print) result.push({op:"R",i:i+1,j:j+1,read,print,cost:replacement});
  if(swap!==null&&read&&r2&&read!==r2&&read===p2&&r2===print){
    result.push({op:"S",i:i+2,j:j+2,read:read+r2,print:print+p2,cost:swap});
  }
  return result;
}
export function remainingCost(board:TapeBoard,start:Cursor){
  const cache=new Map<string,number>();
  function compute(pos:Cursor):number{
    const key=pos.i+":"+pos.j, known=cache.get(key);
    if(known!==undefined) return known;
    const moves=steps(board,pos);
    const need=moves.length===0?0:Math.min(...moves.map(s=>s.cost+compute(s)));
    cache.set(key,need);
    return need;
  }
  return compute(start);
}
