// SPDX-License-Identifier: GPL-3.0-only
import type {GrayBoard} from "./grayDialRules";
export const grayBoards: GrayBoard[] = [
  {"kind":"boundary","title":"第 3 格怎么读成 7","width":3,"disk":[0,1,2,3,4,5,6,7],"edge":[3,4],"prompt":"只有最高位读头已经跨到新格。屏幕读几？","mask":4,"cards":[3,4,7,5]},
  {"kind":"boundary","title":"换一张盘","width":3,"disk":[0,1,3,2,6,7,5,4],"edge":[3,4],"prompt":"还是这两个格子，还是同一个读头先过界。屏幕读几？","mask":4,"cards":[7,6,4,3]},
  {"kind":"boundary","title":"倒着拨一格","width":3,"disk":[0,1,3,2,6,7,5,4],"edge":[4,3],"prompt":"现在从第 4 格退回第 3 格。中、低位已跨过去，最高位还没跨。屏幕读几？","mask":3,"cards":[4,3,6,2]},
  {"kind":"boundary","title":"跨过零点","width":4,"disk":[0,1,3,2,6,7,5,4,12,13,15,14,10,11,9,8],"edge":[15,0],"prompt":"从第 15 格走向第 0 格。读头可以各自留在接缝任一侧。选出屏幕可能显示的全部格号。","cards":[[0,8],[0],[0,7,8,15],[0,15]]},
  {"kind":"disk","title":"镜子的接缝","width":3,"slots":8,"circular":true,"prompt":"前四格已经刻好 000、001、011、010。选一张八格闭环码盘，把后半圈刻完。","cards":[[0,1,3,2,4,5,7,6],[0,1,3,2,6,7,5,4],[0,1,3,2,6,4,5,7],[0,1,3,2,6,7,5,5]]},
  {"kind":"disk","title":"最后一格还要回头","width":3,"slots":6,"circular":true,"prompt":"选一张六格闭环码盘，每格标签唯一，每条接缝只变一位。","cards":[[0,1,3,2,6,7],[0,1,3,2,6,2],[0,1,3,7,5,4],[0,1,3,7,6,5]]},
  {"kind":"disk","title":"字样还在，地址变了","width":3,"slots":6,"circular":true,"required":[4,5],"prompt":"闭环验收后，标签 100 还必须让屏幕显示第 5 格。","cards":[[0,1,3,7,5,4,6,2],[0,4,5,7,3,1],[0,1,3,2,6,4],[0,1,3,2,6,7]]},
  {"kind":"disk","title":"挡块限制了行程","width":3,"slots":5,"circular":false,"prompt":"滑杆有五格，两端有挡块。相邻各变一位，每格标签唯一。选一条标尺。","cards":[[0,1,3,1,5],[0,1,3,2,6],[0,1,3,6,7],[0,1,3,2,7]]},
  {"kind":"trace","title":"漏了一拍","width":3,"disk":[0,1,3,2,6,7,5,4],"prompt":"观察记录 000 → 011。机械试验给定每拍只向前走一格。选能重现记录的试验单。","expected":[0,3],"cards":[{"steps":[0,1],"sampled":[0,1]},{"steps":[0,1,2],"sampled":[0,1]},{"steps":[0,1,2],"sampled":[1,2]},{"steps":[0,1,2],"sampled":[0,2]}]},
  {"kind":"trace","title":"轴没动，码变了","width":3,"disk":[0,1,3,2,6,7,5,4],"prompt":"轴被锁在第 0 格，两次记录为 000、010。选能重现记录的试验单。","expected":[0,2],"cards":[{"steps":[0,0],"sampled":[0,1],"flip":[1,2]},{"steps":[0,0],"sampled":[0,1],"flip":[1,1]},{"steps":[0,0],"sampled":[0,1],"flip":[0,2]},{"steps":[0,0],"sampled":[0,1]}]},
  {"kind":"trace","title":"读头跨了三格","width":3,"disk":[0,1,3,2,6,7,5,4],"expected":[2],"prompt":"同一拍，高、中、低位读头依次对着第 2、3、4 格。哪张维修单能复现 010，并且三个读头都选对了格子？","heads":[2,3,4],"cards":[{"steps":[2],"sampled":[0],"heads":[2,2,3]},{"steps":[2],"sampled":[0],"heads":[2,2,4]},{"steps":[2],"sampled":[0],"heads":[2,3,4]},{"steps":[2],"sampled":[0],"heads":[4,3,2]}]},
  {"kind":"evidence","title":"同一盏灯，多种来路","width":3,"disk":[0,1,3,2,6,7,5,4],"expected":[2],"prompt":"最后只收到 010。有哪些维修记录仍说得通？把所有符合的记录一起留档。","histories":[{"steps":[3],"sampled":[0]},{"steps":[0],"sampled":[0],"flip":[0,2]},{"steps":[2,3],"sampled":[1]},{"steps":[0],"sampled":[0],"flip":[0,1]}],"cards":[[0,1],[0,2],[0,1,2,3],[0,1,2]]}
];
