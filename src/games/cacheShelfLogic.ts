// SPDX-License-Identifier: GPL-3.0-only
export type CachePolicy = "fifo" | "lru";
export type CacheConfig = {cap: number; policy: CachePolicy};
export type CacheBoard = {
  readonly id:string; readonly title:string; readonly trace:string;
  readonly capacities:readonly number[]; readonly policies:readonly CachePolicy[];
  readonly misses:number; readonly marker?:{step:number; hit:boolean};
};

export function replayShelf(trace:string, {cap, policy}:CacheConfig) {
  const shelf:string[]=[];
  let misses=0;
  return [...trace].map(book=>{
    const at=shelf.indexOf(book), hit=at>=0;
    let victim:string|null=null;
    if(hit) {
      if(policy==="lru") shelf.push(shelf.splice(at,1)[0]);
    } else {
      misses++;
      if(shelf.length===cap) victim=shelf.shift()??null;
      shelf.push(book);
    }
    return {book, hit, victim, misses, shelf:[...shelf]};
  });
}
