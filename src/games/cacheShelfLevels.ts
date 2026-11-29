// SPDX-License-Identifier: GPL-3.0-only
import type {CacheBoard} from "./cacheShelfLogic";

export const cacheShelfLevels: readonly CacheBoard[] = [
  {"id":"cache-shelf-01","title":"两本书轮流来","trace":"ABAB","capacities":[1,2],"policies":["fifo"],"misses":2},
  {"id":"cache-shelf-02","title":"命中之后要不要调顺序","trace":"ABACBA","capacities":[2],"policies":["fifo","lru"],"misses":5},
  {"id":"cache-shelf-03","title":"回放标记","trace":"CAABCBDC","capacities":[2,3],"policies":["fifo"],"misses":5,"marker":{"step":5,"hit":false}},
  {"id":"cache-shelf-04","title":"补上丢失的总数","trace":"DCDACCCD","capacities":[2,3],"policies":["fifo","lru"],"misses":4},
  {"id":"cache-shelf-05","title":"查两个记录","trace":"CBCDBCBB","capacities":[2,3],"policies":["fifo","lru"],"misses":5,"marker":{"step":5,"hit":true}},
  {"id":"cache-shelf-06","title":"两种配置都吻合","trace":"DEAEEDCDDE","capacities":[2,3],"policies":["fifo","lru"],"misses":6,"marker":{"step":8,"hit":true}},
  {"id":"cache-shelf-07","title":"留住近客","trace":"DABCCAEABD","capacities":[2,3],"policies":["fifo","lru"],"misses":8,"marker":{"step":6,"hit":true}},
  {"id":"cache-shelf-08","title":"下一次才看明白","trace":"ADEEBDDCDC","capacities":[2,3],"policies":["fifo","lru"],"misses":6,"marker":{"step":6,"hit":true}},
  {"id":"cache-shelf-09","title":"跨台登记","trace":"BECBABDACACE","capacities":[2,3,4],"policies":["fifo","lru"],"misses":9,"marker":{"step":10,"hit":true}},
  {"id":"cache-shelf-10","title":"顺序有两解","trace":"CEEBCACDCCEC","capacities":[2,3,4],"policies":["fifo","lru"],"misses":7,"marker":{"step":7,"hit":true}},
  {"id":"cache-shelf-11","title":"丢失的一格","trace":"EECEDDDACECD","capacities":[2,3,4],"policies":["fifo","lru"],"misses":7,"marker":{"step":9,"hit":true}},
  {"id":"cache-shelf-12","title":"格子更多，却多取一次","trace":"EABCDABEABCDEAD","capacities":[3,4],"policies":["fifo","lru"],"misses":12,"marker":{"step":6,"hit":true}},
];
