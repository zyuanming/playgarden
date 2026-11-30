// SPDX-License-Identifier: GPL-3.0-only
export type ScanLevel={title:string;rect:readonly [number,number,number,number];order:"row"|"morton";maxReads:number;maxExtra:number;maxSpan?:number;blocked?:readonly number[]};
export const mortonScanLevels:readonly ScanLevel[]=[
  { title: "对齐方块", rect: [0,0,4,4], order: "morton", maxReads: 1, maxExtra: 0 },
  { title: "向右移一格", rect: [1,0,4,4], order: "morton", maxReads: 7, maxExtra: 0 },
  { title: "逐行读长条", rect: [0,0,8,1], order: "row", maxReads: 1, maxExtra: 0 },
  { title: "换成 Z 序", rect: [0,0,8,1], order: "morton", maxReads: 3, maxExtra: 2 },
  { title: "只合并便宜的间隔", rect: [1,1,3,3], order: "morton", maxReads: 2, maxExtra: 2 },
  { title: "两处一样便宜", rect: [3,1,3,2], order: "morton", maxReads: 3, maxExtra: 4 },
  { title: "别一次合太多", rect: [2,1,4,4], order: "morton", maxReads: 4, maxExtra: 6 },
  { title: "绕开保护格", rect: [3,2,3,4], order: "morton", maxReads: 3, maxExtra: 10, blocked: [20] },
  { title: "穿过 31 和 32", rect: [0,3,8,2], order: "morton", maxReads: 3, maxExtra: 8 },
  { title: "限制单次跨度", rect: [1,1,5,5], order: "morton", maxReads: 5, maxExtra: 5, maxSpan: 13 },
  { title: "两种可交付方案", rect: [3,1,4,5], order: "morton", maxReads: 5, maxExtra: 10, blocked: [10], maxSpan: 10 },
  { title: "四条限制一起满足", rect: [2,3,5,3], order: "morton", maxReads: 4, maxExtra: 9, blocked: [34], maxSpan: 14 },
];
