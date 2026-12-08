// SPDX-License-Identifier: GPL-3.0-only
// node scripts/domino-archive/generate.mjs > src/games/dominoArchiveLevels.json
function kit(){
 let seed=0xdec08133; const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const adj=(i,k,w,h)=>{if(k===0)return i%w+1<w?i+1:-1;if(k===1)return i+w<w*h?i+w:-1;if(k===2)return i%w?i-1:-1;return i>=w?i-w:-1};
 const kind=(a,b)=>Math.max(a,b)*(Math.max(a,b)+1)/2+Math.min(a,b);
 function create(w,h){
  let tiles=[]; const horizontal=w%2===0;
  if(horizontal){for(let y=0;y<h;y++)for(let x=0;x<w;x+=2)tiles.push([y*w+x,y*w+x+1])}
  else{for(let y=0;y<h;y+=2)for(let x=0;x<w;x++)tiles.push([y*w+x,(y+1)*w+x])}
  let to=new Array(w*h);for(const [a,b] of tiles){to[a]=b;to[b]=a}
  for(let iter=0;iter<3*w*h;iter++){
   const x=rand(w-1),y=rand(h-1),a=y*w+x,b=a+1,c=a+w,d=c+1;
   if(to[a]===b&&to[c]===d){to[a]=c;to[c]=a;to[b]=d;to[d]=b}
   else if(to[a]===c&&to[b]===d){to[a]=b;to[b]=a;to[c]=d;to[d]=c}
  }
  tiles=to.flatMap((b,a)=>a<b?[[a,b]]:[]);
  let pairs=[];for(let b=0;b<h;b++)for(let a=0;a<=b;a++)pairs.push([a,b]);shuffle(pairs);
  const nums=new Array(w*h);tiles.forEach(([a,b],i)=>{let k=rand(2);nums[a]=pairs[i][k];nums[b]=pairs[i][1-k]});
  return {tiles,nums};
 }
 function exact(w,h,nums){
  const N=w*h, CC=N+N/2, cols=Array.from({length:CC},()=>[]), edges=[];
  for(let a=0;a<N;a++)for(let k=0;k<2;k++){
   const b=adj(a,k,w,h); if(b===-1)continue;
   const c=N+kind(nums[a],nums[b]), index=edges.length;
   edges.push({a,b,c,mask:(1n<<BigInt(a))|(1n<<BigInt(b))|(1n<<BigInt(c))});
   cols[a].push(index);cols[b].push(index);cols[c].push(index);
  }
  const bits=cols.map((_,i)=>1n<<BigInt(i)), all=(1n<<BigInt(CC))-1n;
  let count=0,winner,visited=0;const steps=[];
  function search(mask){
   visited++;if(mask===all){count++;winner=steps.slice();return}
   let best=null,key=-1;
   for(let c=0;c<CC;c++){if(mask&bits[c])continue;
    const choices=cols[c].filter(i=>!(edges[i].mask&mask));
    if(!best||choices.length<best.length){best=choices;key=c}
    if(best.length===0)return;
   }
   for(const i of best){steps.push([i,key,best.length]);search(mask|edges[i].mask);steps.pop();if(count>=2)return}
  }
  search(0n);
  const byKind=new Set(), onlyKind=winner?.filter(([i,c,k],idx)=>{if(k!==1||c<N)return false; if(byKind.has(c))return false;byKind.add(c);return true}).length??0;
  return {count,visited,winner:winner?.map(([i])=>[edges[i].a,edges[i].b]), deductions:winner?.map(([i,c,k])=>[edges[i].a,edges[i].b,c,k]),onlyKind,branches:winner?.filter(x=>x[2]!==1).length??0};
 }
 function independent(w,h,nums){
  const N=w*h,occupied=new Uint8Array(N),used=new Set(); let count=0, nodes=0, solution=null;const route=[];
  function walk(i){
   nodes++;while(i<N&&occupied[i])i++;
   if(i===N){count++;solution=route.map(t=>t.slice());return}
   for(const j of (i%w===w-1?[i+w]:[i+1,i+w])){
    if(j>=N||occupied[j])continue;
    const a=nums[i],b=nums[j],k=a<b?a+":"+b:b+":"+a;if(used.has(k))continue;
    used.add(k);occupied[i]=1;occupied[j]=1;route.push([i,j]);walk(i+1);route.pop();occupied[i]=0;occupied[j]=0;used.delete(k);
    if(count>=2)return;
   }
  }
  walk(0);return {count,nodes,solution};
 }
 function canon(w,h,nums){
  const forms=[];for(let fy=0;fy<2;fy++)for(let fx=0;fx<2;fx++){let m=new Map(),s="";for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=nums[(fy?h-1-y:y)*w+(fx?w-1-x:x)];if(!m.has(n))m.set(n,m.size);s+=m.get(n)}forms.push(s)}return w+"x"+h+":"+forms.sort()[0];
 }
 const signature=tiles=>tiles.map(t=>t.join("-")).sort().join("/");
 return {create,exact,independent,canon,signature};
}
const shape = ({w,h,solution})=>[0,1,2,3].map(f=>solution.map(edge=>edge.map(p=>((f&2)?h-1-Math.floor(p/w):Math.floor(p/w))*w+((f&1)?w-1-p%w:p%w)).sort((a,b)=>a-b).join("-")).sort().join("|")).sort()[0];
function campaign(kit,shape){
 const {create,exact,independent,canon,signature}=kit();const batches=[[4,[9,3],4],[5,[36,12],3],[6,[36,28],2],[7,[30,46],1]];
 const counts=[],out=[],dets=[],amb={};let n=0,indNodes=0;
 for(const [w,quota,maxShape] of batches){
  const h=w-1, seen=new Set(), motifs=new Map(), buckets=[[],[]];let attempt=0;
  while(buckets.some((b,i)=>b.length<quota[i])){
   if(++attempt>70000)throw Error("quota "+w+" "+buckets.map(x=>x.length));
   const {nums,tiles}=create(w,h), sol=exact(w,h,nums);
   if(sol.count!==1){if(!amb[w]&&sol.count===2){const x=independent(w,h,nums);if(x.count!==2)throw Error("amb disagreement");amb[w]=nums.join("")}continue;}
   const cls=Number(sol.branches>0), key=canon(w,h,nums), motif=shape({w,h,solution:tiles});
   if(buckets[cls].length===quota[cls]||seen.has(key)||(motifs.get(motif)??0)>=maxShape)continue;
   seen.add(key);motifs.set(motif,(motifs.get(motif)??0)+1);
   const alt=independent(w,h,nums);indNodes+=alt.nodes;
   if(alt.count!==1||signature(sol.winner)!==signature(alt.solution)||signature(tiles)!==signature(alt.solution))throw Error("bad "+w);
   buckets[cls].push({w,h,grid:nums.join(""),solution:alt.solution,branches:sol.branches,size:sol.onlyKind,keys:sol.deductions});
  }
  const group=buckets.flatMap(b=>b.sort((a,c)=>a.branches-c.branches||c.size-a.size));
  out.push(...group.map(({w,h,grid})=>({w,h,grid}))); dets.push(...group);
  counts.push({w,h,attempt,range:`${n+1}–${n+group.length}`,motifs:motifs.size,max:Math.max(...motifs.values()),branches:Object.fromEntries(Array.from(new Set(group.map(x=>x.branches))).map(k=>[k,group.filter(x=>x.branches===k).length]))});n+=group.length;
 }
 const zero=Array(12).fill(0);if(exact(4,3,zero).count||independent(4,3,zero).count)throw Error("bad zero");
 return {out,dets,amb,counts,indNodes};
}
const d = campaign(kit,shape);
console.error(JSON.stringify({counts:d.counts,indNodes:d.indNodes,ambiguous:d.amb},null,2));
console.log("[\n"+ d.dets.map(({w,h,grid,solution})=>"  "+JSON.stringify({w,h,grid,solution})).join(",\n")+"\n]");
