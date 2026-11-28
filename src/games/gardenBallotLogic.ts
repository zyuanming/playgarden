// SPDX-License-Identifier: GPL-3.0-only
export type BallotBoard={
  id:string;title:string;candidates:string;
  fixed:readonly (readonly [string,number])[];
  cards:readonly (readonly string[])[];
  goal:{winner:string;firstOut?:string;finalists?:string};
};
export type Tally={active:string;votes:Record<string,number>;out:string;ties:string[];winner:string};
export const projects:Record<string,string>={A:"风铃",B:"喷泉",C:"花墙",D:"凉亭",E:"池塘"};
export function tallyBallots(board:BallotBoard,selected:readonly number[]){
  const ballots=[...board.fixed,...board.cards.map((options,i)=>[options[selected[i]],1] as const)];
  const total=ballots.reduce((sum,[,weight])=>sum+weight,0);
  const majority=Math.floor(total/2)+1;
  let active=board.candidates;
  const rounds:Tally[]=[];
  while(active.length){
    const votes:Record<string,number>=Object.fromEntries([...active].map(c=>[c,0]));
    for(const [ranking,weight] of ballots){
      const top=[...ranking].find(c=>active.includes(c));
      if(top)votes[top]+=weight;
    }
    const winner=[...active].find(c=>votes[c]>=majority)??"";
    const fewest=Math.min(...Object.values(votes));
    const ties=winner?[]:[...active].filter(c=>votes[c]===fewest).sort();
    const out=ties.at(-1)??"";
    rounds.push({active,votes,winner,out,ties});
    if(winner||!out)break;
    active=active.replace(out,"");
  }
  return {rounds,majority,total};
}
export function assessBallot(board:BallotBoard,rounds:readonly Tally[]){
  const end=rounds.at(-1);
  return [
    {id:"winner",label:"胜出项目",expected:board.goal.winner,actual:end?.winner??""},
    ...(board.goal.firstOut?[{id:"first",label:"最先出局",expected:board.goal.firstOut,actual:rounds[0]?.out??""}]:[]),
    ...(board.goal.finalists?[{id:"pair",label:"胜出轮剩余",expected:board.goal.finalists,actual:end?.active??""}]:[]),
  ].map(g=>({...g,match:[...g.expected].sort().join("")===[...g.actual].sort().join("")}));
}
