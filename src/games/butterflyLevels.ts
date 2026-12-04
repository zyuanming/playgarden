// SPDX-License-Identifier: GPL-3.0-only
import { butterflyExpansion, butterflyExpansionProbes } from "./butterflyExpansion";

export type Complex = [number, number];
type Check = number | "all" | "budget" | "power";
export type Plan = { label: string; split?: "halves"; rotation?: "reverse" | "flat"; wiring?: "duplicate" | "adjacent"; swapPair?: number; method?: "direct"; directChild?: 0 | 1 };
export type Probe = { id: number; faultPlans: Plan[]; picks: {label:string; bin:number; measurement:"power" | "complex"}[] };

export type Level = { id: number; title: string; input: number[]; plans: Plan[]; checks: Check[]; hint: string; budget: number };

const add=([ar,ai]: Complex,[br,bi]: Complex): Complex =>[ar+br,ai+bi];
const sub=([ar,ai]: Complex,[br,bi]: Complex): Complex =>[ar-br,ai-bi];
const mul=([ar,ai]: Complex,[br,bi]: Complex): Complex =>[ar*br-ai*bi,ar*bi+ai*br];
const w=(n: number,k: number): Complex =>[Math.cos(2*Math.PI*k/n),-Math.sin(2*Math.PI*k/n)];
export const norm=([r,i]: Complex)=>r*r+i*i;
export const close=(a: number,b: number)=>Math.abs(a-b)<1e-8;
export const pairClose=(a: Complex,b: Complex)=>a.every((x,i)=>close(x,b[i]));
export function direct(xs: number[],sign=-1): Complex[]{
  return xs.map((_,k)=>{
    let re=0,im=0;
    for (const [j,x] of xs.entries()){
      const angle=sign*2*Math.PI*j*k/xs.length;
      re+=x*Math.cos(angle);
      im+=x*Math.sin(angle);
    }
    return [re,im];
  });
}
function recurse(xs: number[],sign=1): {bins: Complex[]; cost: number}{
  if(xs.length===1)return {bins:[[xs[0],0]],cost:0};
  const e=recurse(xs.filter((_,i)=>i%2===0),sign);
  const o=recurse(xs.filter((_,i)=>i%2===1),sign);
  const sums=[],diffs=[];
  for(const [k,ev] of e.bins.entries()){
    const spun=mul(o.bins[k],w(xs.length,sign*k));
    sums.push(add(ev,spun));
    diffs.push(sub(ev,spun));
  }
  return {bins:[...sums,...diffs],cost:e.cost+o.cost+xs.length/2};
}
export function simulate(input: number[],plan: Plan){
  const n=input.length,h=n/2, sign=plan.rotation==="reverse"?-1:1;
  if(plan.method==="direct")return {bins:direct(input),cost:n*n,trace:null};
  const parts=plan.split==="halves"?[input.slice(0,h),input.slice(h)]:[input.filter((_,i)=>i%2===0),input.filter((_,i)=>i%2===1)];
  const [e,o]=parts.map((part,i)=>plan.directChild===i?{bins:direct(part,-sign),cost:h*h}:recurse(part,sign));
  const trace=[];
  const bins=Array<Complex>(n);
  for(let k=0;k<h;k++){
    const weight=w(n,plan.rotation==="flat"?0:k*sign);
    const spun=mul(o.bins[k],weight);
    const plus=add(e.bins[k],spun);
    const minus=plan.wiring==="duplicate"?plus:sub(e.bins[k],spun);
    const swap=plan.swapPair===k;
    const slot=plan.wiring==="adjacent"?k*2:k;
    const paired=plan.wiring==="adjacent"?slot+1:k+h;
    bins[slot]=swap?minus:plus;
    bins[paired]=swap?plus:minus;
    trace.push({k,e:e.bins[k],o:o.bins[k],weight,spun,plus,minus,slots:[slot,paired]});
  }
  return {bins,cost:e.cost+o.cost+h,parts,trace};
}
const P=(label: string,patch: Omit<Plan,'label'>={}): Plan=>({label,...patch});
const F=P("偶奇拆分 · 按频点旋转 · 加减配对");
const H=P("前后分半",{split:"halves"});
const R=P("反向旋转",{rotation:"reverse"});
const T=P("每对都不转",{rotation:"flat"});
const Q=P("两个端口都相加",{wiring:"duplicate"});
const A=P("把成对结果放相邻格",{wiring:"adjacent"});
const D=P("逐项直接计算",{method:"direct"});
const L=P("左支路逐项计算",{directChild:0});
const Y=P("右支路逐项计算",{directChild:1});
const S=(k: number)=>P("交换第 "+k+" 对的出口",{swapPair:k});
const all="all", budget="budget";
const rules: [string,number[],Plan[],Check[],string][] = [
["按位置分两组",[1,2,3,4],[H,F],[0,1,2],"按 0、2 和 1、3 分开。两组的相减结果都是 −2。"],
["四分之一圈",[1,2,3,4],[T,R,F],[1],"看第 1 对。奇支路的 −2 乘 −i 会变成向上的 2i。"],
["下路要相减",[1,2,3,4],[Q,F,S(1)],[2,3],"第 0 对输出第 0 和第 2 槽，其中第 2 槽用减法。"],
["两张一样高的图",[1,2,3,4],[R,F],["power",1],"反向旋转不会改变功率。试试能不能用频点 1 的复数箭头看出差别。"],
["配对不等于相邻",[1,2,3,4],[A,S(0),F],[all],"第 1 对送往第 1 和第 3 槽。"],
["第八拍的奇偶线",[2,-1,3,4,0,-3,5,1],[F,H,T],[1,4,6],"八点拆成两组四点。第 1 对的转角是 −45°。"],
["算得对也要合预算",[2,-1,3,4,0,-3,5,1],[D,L,F],[all,budget],"逐项直接计算能给出同样的频谱。核对乘法项预算。"],
["零频点只是总和",[0,2,1,0,3,-2,4,1],[H,F,Q],[0,2,4],"第 0 槽是总和，分错支路也可能算对。找一个能同时区分两种故障的频点。"],
["八点的第二号出口",[3,0,2,-2,1,5,4,-3],[S(2),T,F,S(1)],[1,2,6],"看第 2 对：两个出口实部相同，虚部一正一负。"],
["十六点的支路账单",[1,0,3,-2,4,1,-3,2,0,5,1,-1,6,-4,2,3],[Y,F,D],[all,budget],"十六点的全蝶形有四层，每层八个蝶形。"],
["校对转向和排线",[3,1,4,1,5,9,2,6],[R,A,F,Q],[1,3,4,7],"逐个比较三块故障板。选中的一个频点必须让三块都与标准板不同。"],
["频谱交付审计",[1,2,0,-1,3,5,1,4],[S(1),D,F,S(2)],[1,2,budget],"三个检查要同时通过。正确的频点也可能花超预算。"]
];
const openingLevels: Level[] = rules.map(([title,input,plans,checks,hint],i)=>({
  id:i+1,title,input,plans,checks,hint,budget:input.length/2*Math.log2(input.length)
}));
export const butterflyLevels: Level[] = [...openingLevels, ...butterflyExpansion];
export const probes: Probe[] = [
  {id:4, faultPlans:[R], picks:[
    {label:"只看 1 号槽的强度",bin:1,measurement:"power"},
    {label:"看 1 号槽的完整箭头",bin:1,measurement:"complex"},
    {label:"看 0 号槽的完整箭头",bin:0,measurement:"complex"}
  ]},
  {id:8,  faultPlans:[H,Q], picks:[0,2,4].map(bin=>({label:"检查频点 "+bin,bin,measurement:"complex"}))},
  {id:11,faultPlans:[R,A,Q],picks:[1,4,5,7].map(bin=>({label:"检查频点 "+bin,bin,measurement:"complex"}))},
  ...butterflyExpansionProbes,
];
