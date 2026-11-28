// SPDX-License-Identifier: GPL-3.0-only
import type { SurveyBoard } from "./latticeSurveyLogic";
export const latticeSurveyLevels = [
  {"id":"lattice-survey-01","title":"棚边第一桩","choices":[[[4,6]],[[1,3]],[[1,4],[5,2]]],"area2":15},
  {"id":"lattice-survey-02","title":"半块石砖","choices":[[[1,3]],[[3,6],[2,5]],[[6,0],[4,0]]],"area2":15},
  {"id":"lattice-survey-03","title":"斜边上的点","choices":[[[0,4],[2,5]],[[1,1],[5,6]],[[1,5],[2,2]]],"area2":14},
  {"id":"lattice-survey-04","title":"大小一样的空地","choices":[[[2,4]],[[5,6],[2,6]],[[5,5],[3,5]],[[3,0],[5,2]]],"area2":7,"boundary":5},
  {"id":"lattice-survey-05","title":"栈道的接点","choices":[[[3,2]],[[6,5],[5,6]],[[4,2],[0,3]],[[2,1],[4,0]]],"area2":5,"boundary":5},
  {"id":"lattice-survey-06","title":"两个合适的场地","choices":[[[3,4],[3,0]],[[1,2],[4,2]],[[1,0],[6,3]],[[5,5],[3,3]]],"area2":6,"boundary":4},
  {"id":"lattice-survey-07","title":"凹进去的花圃","choices":[[[5,5],[1,4]],[[6,6],[6,5]],[[4,6],[2,3]],[[0,1],[3,5]]],"area2":10,"boundary":4},
  {"id":"lattice-survey-08","title":"多一排石钉","choices":[[[2,0],[4,6]],[[3,3],[3,1],[0,6]],[[6,5],[3,5]],[[1,5],[6,1]]],"area2":6,"boundary":6},
  {"id":"lattice-survey-09","title":"同面积不同边","choices":[[[3,6],[1,3]],[[5,1],[4,5]],[[5,3],[2,4]],[[5,2],[4,3]],[[1,2],[5,4],[4,1]]],"area2":11,"boundary":5},
  {"id":"lattice-survey-10","title":"折返登记","choices":[[[2,5],[4,2]],[[6,6],[6,0]],[[4,3],[3,5]],[[1,0],[5,6]],[[3,2],[6,5],[0,4]]],"area2":15,"boundary":7},
  {"id":"lattice-survey-11","title":"留出走道","choices":[[[5,2],[1,6],[6,2]],[[3,2],[5,3],[0,5]],[[4,0],[0,1],[1,4]],[[5,4],[4,5],[4,4]],[[0,4],[6,1],[3,6]]],"area2":6,"boundary":8},
  {"id":"lattice-survey-12","title":"最后一块地","choices":[[[0,2],[1,4],[2,0]],[[5,3],[2,2],[2,3]],[[5,4],[2,6],[2,5]],[[3,0],[0,5],[5,0]],[[6,6],[5,2],[4,6]]],"area2":16,"boundary":8},
] as const satisfies readonly SurveyBoard[];
