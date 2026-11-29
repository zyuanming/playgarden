// SPDX-License-Identifier: GPL-3.0-only
import type {SignalBoard} from "./signalRepairLogic";

export const signalRepairLevels: readonly SignalBoard[] = [
  {"id":"signal-repair-01","title":"起点无杂音","frames":["10110100"]},
  {"id":"signal-repair-02","title":"第一盏校验灯","frames":["10110011"]},
  {"id":"signal-repair-03","title":"第三位偏了","frames":["10001010"]},
  {"id":"signal-repair-04","title":"两盏灯指向六","frames":["11001000"]},
  {"id":"signal-repair-05","title":"三路一起亮","frames":["10000101"]},
  {"id":"signal-repair-06","title":"第八位的回声","frames":["01100111"]},
  {"id":"signal-repair-07","title":"亮灯却不能修","frames":["00000011"]},
  {"id":"signal-repair-08","title":"末位也会一起变","frames":["00001100"]},
  {"id":"signal-repair-09","title":"双线值班","frames":["10010010","10100100"]},
  {"id":"signal-repair-10","title":"一条能修，一条重发","frames":["11101001","10001110"]},
  {"id":"signal-repair-11","title":"两条都是偶数","frames":["01111000","00100010"]},
  {"id":"signal-repair-12","title":"同样的七格","frames":["11111011","11111010"]},
];
