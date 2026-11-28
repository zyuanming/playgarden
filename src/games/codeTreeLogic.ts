// SPDX-License-Identifier: GPL-3.0-only
export type CodeBoard={
  id:string;title:string;
  choices:readonly (readonly string[])[];
  messages:readonly {text:string;budget:number}[];
};
export const symbols=["A","B","C","D","E"] as const;
export const mailNames=["甲信","乙信"] as const;
export function inspectCodes(board:CodeBoard,selected:readonly number[]){
  const codes=board.choices.map((choices,i)=>choices[selected[i]??0]);
  const clashes:{short:number;long:number;equal:boolean}[]=[];
  codes.forEach((a,i)=>codes.slice(i+1).forEach((b,j)=>{
    const k=i+j+1;
    if(b.startsWith(a)) clashes.push({short:i,long:k,equal:a===b});
    else if(a.startsWith(b)) clashes.push({short:k,long:i,equal:false});
  }));
  const messages=board.messages.map(({text,budget})=>{
    const counts=codes.map((_,i)=>[...text].filter(c=>c===symbols[i]).length);
    const bits=counts.reduce((s,n,i)=>s+n*codes[i].length,0);
    return {text,budget,counts,bits};
  });
  return {codes,clashes,messages};
}
type Branch={prefix:string;end:number[];children:[Branch?,Branch?];x:number;y:number};
export function layoutCodeTree(codes:readonly string[]){
  const make=(prefix:string):Branch=>({prefix,end:[],children:[],x:22+prefix.length*46,y:0});
  const root=make("");
  codes.forEach((code,i)=>{
    let node=root;
    for(const bit of code){
      const k=bit==="0"?0:1;
      node=node.children[k]??(node.children[k]=make(node.prefix+bit));
    }
    node.end.push(i);
  });
  const nodes:Branch[]=[];
  let nextY=25;
  const walk=(node:Branch):void=>{
    nodes.push(node);
    const children=node.children.filter(n=>n!==undefined);
    if(children.length){
      children.forEach(walk);
      node.y=(children[0].y+children[children.length-1].y)/2;
    }else{node.y=nextY;nextY+=37;}
  };
  walk(root);
  return {nodes,height:nextY-11};
}
