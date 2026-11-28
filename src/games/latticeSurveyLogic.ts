// SPDX-License-Identifier: GPL-3.0-only
export type Dot=readonly [number,number];
export type SurveyBoard={id:string;title:string;choices:readonly (readonly Dot[])[];area2:number;boundary?:number};
export const dots:Dot[]=Array.from({length:49},(_,i)=>[i%7,Math.floor(i/7)]);
export const mark="ABCDE";
export const pair=([x,y]:Dot)=>"("+x+", "+y+")";
const turn=(a:Dot,b:Dot,c:Dot)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const between=(a:number,b:number,x:number)=>Math.min(a,b)<=x&&x<=Math.max(a,b);
const on=(a:Dot,b:Dot,p:Dot)=>turn(a,b,p)===0&&between(a[0],b[0],p[0])&&between(a[1],b[1],p[1]);
function intersects(a:Dot,b:Dot,c:Dot,d:Dot){
  const p=turn(a,b,c),q=turn(a,b,d),r=turn(c,d,a),s=turn(c,d,b);
  return p*q<0&&r*s<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b);
}
function gcd(a:number,b:number):number{return b?gcd(b,a%b):a;}
export function measureSurvey(points:readonly Dot[]){
  const edges=points.map((a,i)=>({a,b:points[(i+1)%points.length]}));
  const bad=new Set<number>();
  let crossing=false,straight=false;
  const turns=points.map((b,i)=>{
    const before=(i+points.length-1)%points.length,v=turn(points[before],b,edges[i].b);
    if(v===0){straight=true;bad.add(before);bad.add(i);}
    return v;
  });
  edges.forEach(({a,b},i)=>edges.forEach(({a:c,b:d},j)=>{
    if(j<=i+1||i===0&&j===edges.length-1)return;
    if(intersects(a,b,c,d)){crossing=true;bad.add(i);bad.add(j);}
  }));
  const area2=Math.abs(edges.reduce((s,{a,b})=>s+a[0]*b[1]-b[0]*a[1],0));
  const fault=crossing?"线段交叉、接触或重叠。":straight?"每个桩都要转弯，不能沿直线折返或直走。":area2===0?"没有围出面积。":"";
  const boundary=fault?0:edges.reduce((n,{a,b})=>n+gcd(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])),0);
  const edgeDots=fault?[]:dots.filter(p=>edges.some(({a,b})=>on(a,b,p)));
  const insideDots=fault?[]:dots.filter(p=>!edgeDots.includes(p)&&edges.reduce((inside,{a,b})=>{
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])return !inside;
    return inside;
  },false));
  const concave=!fault&&turns.some(x=>x>0)&&turns.some(x=>x<0);
  return {edges,bad,fault,area2,boundary,edgeDots,insideDots,concave};
}
