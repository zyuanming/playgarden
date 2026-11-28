// SPDX-License-Identifier: GPL-3.0-only
import type { TapeBoard } from "./printTapeLogic";
export const printTapeLevels = [
  {"id":"print-tape-01","title":"夹着一张多余的牌","source":"ABXC","target":"ABC","costs":[1,1,1,null],"budget":1},
  {"id":"print-tape-02","title":"空一格补进去","source":"ACD","target":"ABCD","costs":[1,1,1,null],"budget":1},
  {"id":"print-tape-03","title":"换掉一张","source":"ABCD","target":"AXCD","costs":[1,1,1,null],"budget":1},
  {"id":"print-tape-04","title":"两个一样的起点","source":"AAB","target":"AB","costs":[1,1,1,null],"budget":1},
  {"id":"print-tape-05","title":"保留中间长串","source":"ABCD","target":"BCDA","costs":[1,1,1,null],"budget":2},
  {"id":"print-tape-06","title":"邻符倒过来了","source":"ABCD","target":"ACBD","costs":[1,1,1,1],"budget":1},
  {"id":"print-tape-07","title":"连续两次倒印","source":"ABCD","target":"BADC","costs":[1,1,1,1],"budget":2},
  {"id":"print-tape-08","title":"先移开一个前缀","source":"DEABCD","target":"ABDC","costs":[1,1,2,1],"budget":3},
  {"id":"print-tape-09","title":"再算一次换牌的成本","source":"AXBC","target":"XABC","costs":[1,1,3,null],"budget":2},
  {"id":"print-tape-10","title":"插入和删除不是同价","source":"DABEC","target":"ABCD","costs":[2,1,3,2],"budget":4},
  {"id":"print-tape-11","title":"两步也能同价","source":"CABDEC","target":"BACDFC","costs":[2,1,3,2],"budget":8},
  {"id":"print-tape-12","title":"修好整条印带","source":"BDCDABAE","target":"CBDEADAE","costs":[2,1,3,2],"budget":8},
] as const satisfies readonly TapeBoard[];
