// SPDX-License-Identifier: GPL-3.0-only
import type { ClockBoard } from "./clockCalibrationLogic";
export const clockCalibrationLevels = [
  {"id":"clock-calibration-01","title":"两圈又一格","window":[8,12],"faults":0,"dials":[[5,1]]},
  {"id":"clock-calibration-02","title":"两个刻度一起看","window":[0,14],"faults":0,"dials":[[3,2],[5,3]]},
  {"id":"clock-calibration-03","title":"出发时间有范围","window":[20,31],"faults":0,"dials":[[4,3],[5,2]]},
  {"id":"clock-calibration-04","title":"双双对得上","window":[7,18],"faults":0,"dials":[[4,0],[6,2]]},
  {"id":"clock-calibration-05","title":"缺一条就不够","window":[0,44],"faults":0,"dials":[[3,2],[4,1],[5,4]]},
  {"id":"clock-calibration-06","title":"周期有重合","window":[15,62],"faults":0,"dials":[[4,1],[6,3],[10,7]]},
  {"id":"clock-calibration-07","title":"过零的刻盘","window":[30,50],"faults":0,"dials":[[4,0],[6,0],[9,3]]},
  {"id":"clock-calibration-08","title":"一个刻盘记错","window":[50,61],"faults":1,"dials":[[3,2],[5,2],[7,4]]},
  {"id":"clock-calibration-09","title":"四份记录","window":[10,34],"faults":1,"dials":[[4,0],[5,3],[7,0],[9,5]]},
  {"id":"clock-calibration-10","title":"两条读数也会撞上","window":[31,63],"faults":1,"dials":[[4,3],[6,3],[7,2],[9,8]]},
  {"id":"clock-calibration-11","title":"换一份怀疑名单","window":[16,62],"faults":1,"dials":[[4,2],[5,4],[6,2],[7,1]]},
  {"id":"clock-calibration-12","title":"钟楼的最后核对","window":[35,65],"faults":1,"dials":[[4,1],[6,3],[7,2],[9,0]]},
] as const satisfies readonly ClockBoard[];
