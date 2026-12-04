// SPDX-License-Identifier: GPL-3.0-only
import type { HandoffLevel } from "./scoreboardHandoffLevels";

export const handoffExpansion: HandoffLevel[] = [
  // 发出任期与登记任期
  {
    id: 13, title: "发牌方先上岗",
    orders: [
      [{"label":"发牌","k":"grant","e":42},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"}],
    ],
    choices: [{"policy":"epoch","order":0,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"X":123},"steps":{"A":"ok","B":"ok","登记":"ignored"}},
  },
  {
    id: 14, title: "东台先收到旧单",
    orders: [
      [{"label":"发牌","k":"grant","e":44},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"}],
    ],
    choices: [{"policy":"epoch","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"epoch","order":0,"durable":true}],
    goal: {"value":{"Y":225},"steps":{"A":"ok","B":"ok","登记":"ignored"}},
  },
  {
    id: 15, title: "任期隔了一届",
    orders: [
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"epoch","order":0,"durable":true},{"policy":"epoch","order":1,"durable":true}],
    goal: {"value":{"X":127},"steps":{"A":"stale","B":"ok"}},
  },
  {
    id: 16, title: "新任先写快一步",
    orders: [
      [{"label":"发牌","k":"grant","e":45},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"epoch","order":0,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"register","order":2,"durable":true}],
    goal: {"value":{"Y":229},"steps":{"A":"stale","B":"ok"}},
  },
  {
    id: 17, title: "发牌不等于封账",
    orders: [
      [{"label":"发牌","k":"grant","e":46},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"}],
    ],
    choices: [{"policy":"epoch","order":0,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"X":131},"steps":{"A":"ok","B":"ok","登记":"registered"}},
  },
  {
    id: 18, title: "晚来的第一笔",
    orders: [
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"}],
    ],
    choices: [{"policy":"epoch","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"epoch","order":0,"durable":true}],
    goal: {"value":{"Y":233},"steps":{"A":"ok","B":"ok","登记":"registered"}},
  },
  {
    id: 19, title: "最后发出的号码",
    orders: [
      [{"label":"发牌","k":"grant","e":47},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"epoch","order":0,"durable":true},{"policy":"epoch","order":1,"durable":true}],
    goal: {"value":{"X":135},"steps":{"A":"stale","B":"ok"}},
  },
  {
    id: 20, title: "两扇门的交接",
    orders: [
      [{"label":"发牌","k":"grant","e":48},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"epoch","order":0,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"register","order":2,"durable":true}],
    goal: {"value":{"Y":237},"steps":{"A":"stale","B":"ok"}},
  },
  // 登记、快照和写入
  {
    id: 21, title: "先结账再开门",
    orders: [
      [{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"}],
      [{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"}],
      [{"label":"登记","k":"mark","x":"X","e":42},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":0,"durable":true}],
    goal: {"value":{"X":119},"steps":{"A":"ok"},"read":{"R":107}},
  },
  {
    id: 22, title: "旧单能不能入账",
    orders: [
      [{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"}],
      [{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"}],
      [{"label":"登记","k":"mark","x":"Y","e":44},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"Y":221},"steps":{"A":"ok"},"read":{"R":208}},
  },
  {
    id: 23, title: "快照多出十一分",
    orders: [
      [{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"}],
      [{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"}],
      [{"label":"登记","k":"mark","x":"X","e":43},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"}],
    ],
    choices: [{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true}],
    goal: {"value":{"X":114},"steps":{"A":"stale"},"read":{"R":100}},
  },
  {
    id: 24, title: "读得准才能加分",
    orders: [
      [{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"}],
      [{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"}],
      [{"label":"登记","k":"mark","x":"Y","e":45},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":0,"durable":true}],
    goal: {"value":{"Y":215},"steps":{"A":"stale"},"read":{"R":200}},
  },
  {
    id: 25, title: "抢在封账之前",
    orders: [
      [{"label":"发牌","k":"grant","e":46},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"登记","k":"mark","x":"X","e":46},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"X":149},"steps":{"A":"ok"},"read":{"R":111}},
  },
  {
    id: 26, title: "换班中途拍照",
    orders: [
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"}],
    ],
    choices: [{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true}],
    goal: {"value":{"Y":250},"steps":{"A":"ok"},"read":{"R":212}},
  },
  {
    id: 27, title: "加分前的签字",
    orders: [
      [{"label":"发牌","k":"grant","e":47},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"登记","k":"mark","x":"X","e":47},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":0,"durable":true}],
    goal: {"value":{"X":151},"steps":{"A":"stale"},"read":{"R":100}},
  },
  {
    id: 28, title: "最后一张结算单",
    orders: [
      [{"label":"发牌","k":"grant","e":48},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"Y":252},"steps":{"A":"stale"},"read":{"R":200}},
  },
  // 同任期的消息顺序
  {
    id: 29, title: "大号写单先到",
    orders: [
      [{"label":"高号","k":"write","x":"X","e":42,"s":2,"v":145,"id":"高号"},{"label":"低号","k":"write","x":"X","e":42,"s":1,"v":123,"id":"低号"},{"label":"同号","k":"write","x":"X","e":42,"s":2,"v":147,"id":"同号"}],
      [{"label":"低号","k":"write","x":"X","e":42,"s":1,"v":123,"id":"低号"},{"label":"高号","k":"write","x":"X","e":42,"s":2,"v":145,"id":"高号"},{"label":"同号","k":"write","x":"X","e":42,"s":2,"v":147,"id":"同号"}],
      [{"label":"同号","k":"write","x":"X","e":42,"s":2,"v":147,"id":"同号"},{"label":"低号","k":"write","x":"X","e":42,"s":1,"v":123,"id":"低号"},{"label":"高号","k":"write","x":"X","e":42,"s":2,"v":145,"id":"高号"}],
    ],
    choices: [{"policy":"sequence","order":2,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true}],
    goal: {"value":{"X":145},"steps":{"低号":"outOfOrder","同号":"outOfOrder"},"applied":1},
  },
  {
    id: 30, title: "同号的第二份",
    orders: [
      [{"label":"高号","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"高号"},{"label":"低号","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"低号"},{"label":"同号","k":"write","x":"Y","e":44,"s":2,"v":248,"id":"同号"}],
      [{"label":"低号","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"高号"},{"label":"同号","k":"write","x":"Y","e":44,"s":2,"v":248,"id":"同号"}],
      [{"label":"同号","k":"write","x":"Y","e":44,"s":2,"v":248,"id":"同号"},{"label":"低号","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"高号"}],
    ],
    choices: [{"policy":"epoch","order":1,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true}],
    goal: {"value":{"Y":246},"steps":{"低号":"outOfOrder","同号":"outOfOrder"},"applied":1},
  },
  {
    id: 31, title: "顺序号跳了一格",
    orders: [
      [{"label":"高号","k":"write","x":"X","e":43,"s":2,"v":147,"id":"高号"},{"label":"低号","k":"write","x":"X","e":43,"s":1,"v":127,"id":"低号"},{"label":"同号","k":"write","x":"X","e":43,"s":2,"v":149,"id":"同号"}],
      [{"label":"低号","k":"write","x":"X","e":43,"s":1,"v":127,"id":"低号"},{"label":"高号","k":"write","x":"X","e":43,"s":2,"v":147,"id":"高号"},{"label":"同号","k":"write","x":"X","e":43,"s":2,"v":149,"id":"同号"}],
      [{"label":"同号","k":"write","x":"X","e":43,"s":2,"v":149,"id":"同号"},{"label":"低号","k":"write","x":"X","e":43,"s":1,"v":127,"id":"低号"},{"label":"高号","k":"write","x":"X","e":43,"s":2,"v":147,"id":"高号"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"epoch","order":1,"durable":true}],
    goal: {"value":{"X":147},"steps":{"低号":"ok","同号":"outOfOrder"},"applied":2},
  },
  {
    id: 32, title: "两张新单挤在一起",
    orders: [
      [{"label":"高号","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"高号"},{"label":"低号","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"低号"},{"label":"同号","k":"write","x":"Y","e":45,"s":2,"v":250,"id":"同号"}],
      [{"label":"低号","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"高号"},{"label":"同号","k":"write","x":"Y","e":45,"s":2,"v":250,"id":"同号"}],
      [{"label":"同号","k":"write","x":"Y","e":45,"s":2,"v":250,"id":"同号"},{"label":"低号","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"高号"}],
    ],
    choices: [{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"Y":248},"steps":{"低号":"ok","同号":"outOfOrder"},"applied":2},
  },
  {
    id: 33, title: "迟到的低号",
    orders: [
      [{"label":"高号","k":"write","x":"X","e":46,"s":5,"v":149,"id":"高号"},{"label":"低号","k":"write","x":"X","e":46,"s":2,"v":131,"id":"低号"},{"label":"同号","k":"write","x":"X","e":46,"s":5,"v":151,"id":"同号"}],
      [{"label":"低号","k":"write","x":"X","e":46,"s":2,"v":131,"id":"低号"},{"label":"高号","k":"write","x":"X","e":46,"s":5,"v":149,"id":"高号"},{"label":"同号","k":"write","x":"X","e":46,"s":5,"v":151,"id":"同号"}],
      [{"label":"同号","k":"write","x":"X","e":46,"s":5,"v":151,"id":"同号"},{"label":"低号","k":"write","x":"X","e":46,"s":2,"v":131,"id":"低号"},{"label":"高号","k":"write","x":"X","e":46,"s":5,"v":149,"id":"高号"}],
    ],
    choices: [{"policy":"sequence","order":2,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true}],
    goal: {"value":{"X":149},"steps":{"低号":"outOfOrder","同号":"outOfOrder"},"applied":1},
  },
  {
    id: 34, title: "同号不重复记",
    orders: [
      [{"label":"高号","k":"write","x":"Y","e":43,"s":5,"v":250,"id":"高号"},{"label":"低号","k":"write","x":"Y","e":43,"s":2,"v":233,"id":"低号"},{"label":"同号","k":"write","x":"Y","e":43,"s":5,"v":252,"id":"同号"}],
      [{"label":"低号","k":"write","x":"Y","e":43,"s":2,"v":233,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":43,"s":5,"v":250,"id":"高号"},{"label":"同号","k":"write","x":"Y","e":43,"s":5,"v":252,"id":"同号"}],
      [{"label":"同号","k":"write","x":"Y","e":43,"s":5,"v":252,"id":"同号"},{"label":"低号","k":"write","x":"Y","e":43,"s":2,"v":233,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":43,"s":5,"v":250,"id":"高号"}],
    ],
    choices: [{"policy":"epoch","order":1,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true}],
    goal: {"value":{"Y":250},"steps":{"低号":"outOfOrder","同号":"outOfOrder"},"applied":1},
  },
  {
    id: 35, title: "旧副本不动分数",
    orders: [
      [{"label":"高号","k":"write","x":"X","e":47,"s":5,"v":151,"id":"高号"},{"label":"低号","k":"write","x":"X","e":47,"s":2,"v":135,"id":"低号"},{"label":"同号","k":"write","x":"X","e":47,"s":5,"v":153,"id":"同号"}],
      [{"label":"低号","k":"write","x":"X","e":47,"s":2,"v":135,"id":"低号"},{"label":"高号","k":"write","x":"X","e":47,"s":5,"v":151,"id":"高号"},{"label":"同号","k":"write","x":"X","e":47,"s":5,"v":153,"id":"同号"}],
      [{"label":"同号","k":"write","x":"X","e":47,"s":5,"v":153,"id":"同号"},{"label":"低号","k":"write","x":"X","e":47,"s":2,"v":135,"id":"低号"},{"label":"高号","k":"write","x":"X","e":47,"s":5,"v":151,"id":"高号"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"epoch","order":1,"durable":true}],
    goal: {"value":{"X":151},"steps":{"低号":"ok","同号":"outOfOrder"},"applied":2},
  },
  {
    id: 36, title: "两次写入都合格",
    orders: [
      [{"label":"高号","k":"write","x":"Y","e":48,"s":5,"v":252,"id":"高号"},{"label":"低号","k":"write","x":"Y","e":48,"s":2,"v":237,"id":"低号"},{"label":"同号","k":"write","x":"Y","e":48,"s":5,"v":254,"id":"同号"}],
      [{"label":"低号","k":"write","x":"Y","e":48,"s":2,"v":237,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":48,"s":5,"v":252,"id":"高号"},{"label":"同号","k":"write","x":"Y","e":48,"s":5,"v":254,"id":"同号"}],
      [{"label":"同号","k":"write","x":"Y","e":48,"s":5,"v":254,"id":"同号"},{"label":"低号","k":"write","x":"Y","e":48,"s":2,"v":237,"id":"低号"},{"label":"高号","k":"write","x":"Y","e":48,"s":5,"v":252,"id":"高号"}],
    ],
    choices: [{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"epoch","order":1,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"Y":252},"steps":{"低号":"ok","同号":"outOfOrder"},"applied":2},
  },
  // 跨任期的顺序号
  {
    id: 37, title: "新班从一号起",
    orders: [
      [{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"新一号","k":"write","x":"X","e":42,"s":2,"v":145,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":41,"s":8,"v":124,"id":"回头单"}],
      [{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"回头单","k":"write","x":"X","e":41,"s":8,"v":124,"id":"回头单"},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"新一号","k":"write","x":"X","e":42,"s":2,"v":145,"id":"新一号"}],
      [{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"新一号","k":"write","x":"X","e":42,"s":2,"v":145,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":41,"s":8,"v":124,"id":"回头单"}],
    ],
    choices: [{"policy":"blind","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true}],
    goal: {"value":{"X":145},"steps":{"A":"ok","回头单":"stale","新一号":"ok"}},
  },
  {
    id: 38, title: "任期比顺序先看",
    orders: [
      [{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"新一号","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":41,"s":8,"v":226,"id":"回头单"}],
      [{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"回头单","k":"write","x":"Y","e":41,"s":8,"v":226,"id":"回头单"},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"新一号","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"新一号"}],
      [{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"新一号","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":41,"s":8,"v":226,"id":"回头单"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"blind","order":2,"durable":true}],
    goal: {"value":{"Y":246},"steps":{"A":"ok","回头单":"ok","新一号":"ok"}},
  },
  {
    id: 39, title: "旧高号的最后机会",
    orders: [
      [{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"新一号","k":"write","x":"X","e":43,"s":2,"v":147,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":41,"s":8,"v":128,"id":"回头单"}],
      [{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"回头单","k":"write","x":"X","e":41,"s":8,"v":128,"id":"回头单"},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"新一号","k":"write","x":"X","e":43,"s":2,"v":147,"id":"新一号"}],
      [{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"新一号","k":"write","x":"X","e":43,"s":2,"v":147,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":41,"s":8,"v":128,"id":"回头单"}],
    ],
    choices: [{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"blind","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"X":147},"steps":{"A":"stale","回头单":"stale","新一号":"ok"}},
  },
  {
    id: 40, title: "先看两个数字",
    orders: [
      [{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"新一号","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":41,"s":8,"v":230,"id":"回头单"}],
      [{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"回头单","k":"write","x":"Y","e":41,"s":8,"v":230,"id":"回头单"},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"新一号","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"新一号"}],
      [{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"新一号","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":41,"s":8,"v":230,"id":"回头单"}],
    ],
    choices: [{"policy":"sequence","order":2,"durable":true},{"policy":"blind","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true}],
    goal: {"value":{"Y":248},"steps":{"A":"ok","回头单":"stale","新一号":"ok"}},
  },
  {
    id: 41, title: "跳任期再归一",
    orders: [
      [{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"新一号","k":"write","x":"X","e":47,"s":1,"v":149,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":46,"s":8,"v":132,"id":"回头单"}],
      [{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"回头单","k":"write","x":"X","e":46,"s":8,"v":132,"id":"回头单"},{"label":"新一号","k":"write","x":"X","e":47,"s":1,"v":149,"id":"新一号"}],
      [{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"新一号","k":"write","x":"X","e":47,"s":1,"v":149,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":46,"s":8,"v":132,"id":"回头单"}],
    ],
    choices: [{"policy":"blind","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true}],
    goal: {"value":{"X":149},"steps":{"A":"ok","回头单":"ok","新一号":"ok"}},
  },
  {
    id: 42, title: "跨两次交班",
    orders: [
      [{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"新一号","k":"write","x":"Y","e":44,"s":1,"v":250,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":43,"s":8,"v":234,"id":"回头单"}],
      [{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"回头单","k":"write","x":"Y","e":43,"s":8,"v":234,"id":"回头单"},{"label":"新一号","k":"write","x":"Y","e":44,"s":1,"v":250,"id":"新一号"}],
      [{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"新一号","k":"write","x":"Y","e":44,"s":1,"v":250,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":43,"s":8,"v":234,"id":"回头单"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"blind","order":2,"durable":true}],
    goal: {"value":{"Y":250},"steps":{"A":"stale","回头单":"stale","新一号":"ok"}},
  },
  {
    id: 43, title: "旧号不能跨任期",
    orders: [
      [{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"新一号","k":"write","x":"X","e":48,"s":1,"v":151,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":47,"s":8,"v":136,"id":"回头单"}],
      [{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"回头单","k":"write","x":"X","e":47,"s":8,"v":136,"id":"回头单"},{"label":"新一号","k":"write","x":"X","e":48,"s":1,"v":151,"id":"新一号"}],
      [{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"新一号","k":"write","x":"X","e":48,"s":1,"v":151,"id":"新一号"},{"label":"回头单","k":"write","x":"X","e":47,"s":8,"v":136,"id":"回头单"}],
    ],
    choices: [{"policy":"sequence","order":1,"durable":true},{"policy":"sequence","order":2,"durable":true},{"policy":"blind","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"X":151},"steps":{"A":"ok","回头单":"stale","新一号":"ok"}},
  },
  {
    id: 44, title: "新班保住第二笔",
    orders: [
      [{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"新一号","k":"write","x":"Y","e":49,"s":1,"v":252,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":48,"s":8,"v":238,"id":"回头单"}],
      [{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"回头单","k":"write","x":"Y","e":48,"s":8,"v":238,"id":"回头单"},{"label":"新一号","k":"write","x":"Y","e":49,"s":1,"v":252,"id":"新一号"}],
      [{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"新一号","k":"write","x":"Y","e":49,"s":1,"v":252,"id":"新一号"},{"label":"回头单","k":"write","x":"Y","e":48,"s":8,"v":238,"id":"回头单"}],
    ],
    choices: [{"policy":"sequence","order":2,"durable":true},{"policy":"blind","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":1,"durable":true}],
    goal: {"value":{"Y":252},"steps":{"A":"ok","回头单":"ok","新一号":"ok"}},
  },
  // 重启后的门槛
  {
    id: 45, title: "重启保住门槛",
    orders: [
      [{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":41,"s":8,"v":119,"id":"测单"}],
      [{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"X","e":41,"s":8,"v":119,"id":"测单"}],
      [{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":41,"s":8,"v":119,"id":"测单"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":0,"durable":false},{"policy":"sequence","order":1,"durable":false},{"policy":"sequence","order":2,"durable":true}],
    goal: {"value":{"X":119},"steps":{"测单":"ok"},"applied":2},
  },
  {
    id: 46, title: "只恢复分数",
    orders: [
      [{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":41,"s":8,"v":221,"id":"测单"}],
      [{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"测单","k":"write","x":"Y","e":41,"s":8,"v":221,"id":"测单"}],
      [{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":41,"s":8,"v":221,"id":"测单"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":false},{"policy":"sequence","order":1,"durable":false},{"policy":"sequence","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"Y":221},"steps":{"测单":"ok"},"applied":2},
  },
  {
    id: 47, title: "停电后的旧单",
    orders: [
      [{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":41,"s":8,"v":123,"id":"测单"}],
      [{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"X","e":41,"s":8,"v":123,"id":"测单"},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"}],
      [{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":41,"s":8,"v":123,"id":"测单"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":1,"durable":false},{"policy":"sequence","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":0,"durable":false}],
    goal: {"value":{"X":147,"Y":230},"steps":{"测单":"stale","N":"ok"},"applied":2},
  },
  {
    id: 48, title: "序号也要恢复",
    orders: [
      [{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":41,"s":8,"v":225,"id":"测单"}],
      [{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"测单","k":"write","x":"Y","e":41,"s":8,"v":225,"id":"测单"},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"}],
      [{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":41,"s":8,"v":225,"id":"测单"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":0,"durable":false},{"policy":"sequence","order":1,"durable":false}],
    goal: {"value":{"Y":248,"X":131},"steps":{"测单":"stale","N":"ok"},"applied":2},
  },
  {
    id: 49, title: "一台休息一台工作",
    orders: [
      [{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":46,"s":1,"v":127,"id":"测单"}],
      [{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"X","e":46,"s":1,"v":127,"id":"测单"}],
      [{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":46,"s":1,"v":127,"id":"测单"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":0,"durable":false},{"policy":"sequence","order":1,"durable":false},{"policy":"sequence","order":2,"durable":true}],
    goal: {"value":{"X":127},"steps":{"测单":"ok"},"applied":2},
  },
  {
    id: 50, title: "重启前的高号",
    orders: [
      [{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":43,"s":1,"v":229,"id":"测单"}],
      [{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"测单","k":"write","x":"Y","e":43,"s":1,"v":229,"id":"测单"}],
      [{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":43,"s":1,"v":229,"id":"测单"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":false},{"policy":"sequence","order":1,"durable":false},{"policy":"sequence","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"Y":229},"steps":{"测单":"ok"},"applied":2},
  },
  {
    id: 51, title: "恢复一半会怎样",
    orders: [
      [{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":47,"s":1,"v":131,"id":"测单"}],
      [{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"X","e":47,"s":1,"v":131,"id":"测单"},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"}],
      [{"label":"重启","k":"restart","x":"X"},{"label":"测单","k":"write","x":"X","e":47,"s":1,"v":131,"id":"测单"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":1,"durable":false},{"policy":"sequence","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":0,"durable":false}],
    goal: {"value":{"X":151,"Y":234},"steps":{"测单":"outOfOrder","N":"ok"},"applied":2},
  },
  {
    id: 52, title: "重启后的那条旧消息",
    orders: [
      [{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":48,"s":1,"v":233,"id":"测单"}],
      [{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"测单","k":"write","x":"Y","e":48,"s":1,"v":233,"id":"测单"},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"}],
      [{"label":"重启","k":"restart","x":"Y"},{"label":"测单","k":"write","x":"Y","e":48,"s":1,"v":233,"id":"测单"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"}],
    ],
    choices: [{"policy":"sequence","order":2,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"sequence","order":0,"durable":false},{"policy":"sequence","order":1,"durable":false}],
    goal: {"value":{"Y":252,"X":135},"steps":{"测单":"outOfOrder","N":"ok"},"applied":2},
  },
  // 同编号的不同请求
  {
    id: 53, title: "编号相同内容相同",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"同号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"重到","k":"write","x":"X","e":42,"s":1,"v":123,"id":"同号"}],
      [{"label":"原单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"同号"},{"label":"重到","k":"write","x":"X","e":42,"s":1,"v":123,"id":"同号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"}],
      [{"label":"重到","k":"write","x":"X","e":42,"s":1,"v":123,"id":"同号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"原单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"同号"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"X":145},"steps":{"原单":"ok","重到":"replay"},"applied":2},
  },
  {
    id: 54, title: "同一个编号被改了",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"同号"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"重到","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"同号"}],
      [{"label":"原单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"同号"},{"label":"重到","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"同号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"}],
      [{"label":"重到","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"同号"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"原单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"同号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true}],
    goal: {"value":{"Y":246},"steps":{"原单":"ok","重到":"replay"},"applied":2,"read":{"R":246}},
  },
  {
    id: 55, title: "同分数换了顺序号",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"同号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"重到","k":"write","x":"X","e":43,"s":1,"v":128,"id":"同号"}],
      [{"label":"原单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"同号"},{"label":"重到","k":"write","x":"X","e":43,"s":1,"v":128,"id":"同号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"}],
      [{"label":"重到","k":"write","x":"X","e":43,"s":1,"v":128,"id":"同号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"原单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"同号"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"X":147},"steps":{"原单":"ok","重到":"conflict"},"applied":2},
  },
  {
    id: 56, title: "冲突以后原回执仍在",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"同号"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"重到","k":"write","x":"Y","e":45,"s":1,"v":230,"id":"同号"}],
      [{"label":"原单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"同号"},{"label":"重到","k":"write","x":"Y","e":45,"s":1,"v":230,"id":"同号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"}],
      [{"label":"重到","k":"write","x":"Y","e":45,"s":1,"v":230,"id":"同号"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"原单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"同号"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true}],
    goal: {"value":{"Y":248},"steps":{"原单":"ok","重到":"conflict"},"applied":2,"read":{"R":248}},
  },
  {
    id: 57, title: "重复单只有一笔",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"同号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"重到","k":"write","x":"X","e":46,"s":2,"v":131,"id":"同号"}],
      [{"label":"原单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"同号"},{"label":"重到","k":"write","x":"X","e":46,"s":2,"v":131,"id":"同号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"}],
      [{"label":"重到","k":"write","x":"X","e":46,"s":2,"v":131,"id":"同号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"原单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"同号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":2,"durable":true}],
    goal: {"value":{"X":149},"steps":{"原单":"ok","重到":"conflict"},"applied":2},
  },
  {
    id: 58, title: "另一个编号却同序号",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"同号"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"重到","k":"write","x":"Y","e":43,"s":2,"v":233,"id":"同号"}],
      [{"label":"原单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"同号"},{"label":"重到","k":"write","x":"Y","e":43,"s":2,"v":233,"id":"同号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"}],
      [{"label":"重到","k":"write","x":"Y","e":43,"s":2,"v":233,"id":"同号"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"原单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"同号"}],
    ],
    choices: [{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"Y":250},"steps":{"原单":"ok","重到":"conflict"},"applied":2,"read":{"R":250}},
  },
  {
    id: 59, title: "重复单碰到新分数",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"同号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"重到","k":"write","x":"X","e":47,"s":2,"v":136,"id":"同号"}],
      [{"label":"原单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"同号"},{"label":"重到","k":"write","x":"X","e":47,"s":2,"v":136,"id":"同号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"}],
      [{"label":"重到","k":"write","x":"X","e":47,"s":2,"v":136,"id":"同号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"原单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"同号"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"X":151},"steps":{"原单":"ok","重到":"conflict"},"applied":2},
  },
  {
    id: 60, title: "给重复单看旧回执",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"同号"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"重到","k":"write","x":"Y","e":48,"s":2,"v":238,"id":"同号"}],
      [{"label":"原单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"同号"},{"label":"重到","k":"write","x":"Y","e":48,"s":2,"v":238,"id":"同号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"}],
      [{"label":"重到","k":"write","x":"Y","e":48,"s":2,"v":238,"id":"同号"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"R","k":"read","x":"Y"},{"label":"原单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"同号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true}],
    goal: {"value":{"Y":252},"steps":{"原单":"ok","重到":"conflict"},"applied":2,"read":{"R":252}},
  },
  // 跨任期回执
  {
    id: 61, title: "旧回执穿过换班",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"联号"},{"label":"新单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":107,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":110,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":107,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":110,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":110,"id":"另一号"},{"label":"新单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":107,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"X":123},"steps":{"新单":"ok","旧重试":"replay","旧新号":"stale"},"applied":2},
  },
  {
    id: 62, title: "同编号跨任期",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"联号"},{"label":"新单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":211,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":211,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":211,"id":"另一号"},{"label":"新单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true}],
    goal: {"value":{"Y":225},"steps":{"新单":"ok","旧重试":"replay","旧新号":"stale"},"applied":2},
  },
  {
    id: 63, title: "旧任期的新请求",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":109,"id":"联号"},{"label":"新单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":109,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":112,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":109,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":109,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":112,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":109,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":112,"id":"另一号"},{"label":"新单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":109,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true}],
    goal: {"value":{"X":127},"steps":{"新单":"ok","旧重试":"replay","旧新号":"ok"},"applied":3},
  },
  {
    id: 64, title: "重试旧单与改旧单",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"联号"},{"label":"新单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":213,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":213,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":213,"id":"另一号"},{"label":"新单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"联号"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"Y":229},"steps":{"新单":"ok","旧重试":"replay","旧新号":"ok"},"applied":3},
  },
  {
    id: 65, title: "换班后收到三封信",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"联号"},{"label":"新单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":112,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":114,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":112,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":114,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":114,"id":"另一号"},{"label":"新单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":112,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true}],
    goal: {"value":{"X":131},"steps":{"新单":"ok","旧重试":"conflict","旧新号":"stale"},"applied":2},
  },
  {
    id: 66, title: "跨任期的同序号",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"联号"},{"label":"新单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":213,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":215,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":213,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":215,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":215,"id":"另一号"},{"label":"新单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":213,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true}],
    goal: {"value":{"Y":233},"steps":{"新单":"ok","旧重试":"conflict","旧新号":"stale"},"applied":2},
  },
  {
    id: 67, title: "新旧两张回执",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":113,"id":"联号"},{"label":"新单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":114,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":116,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":113,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":114,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":116,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":113,"id":"联号"},{"label":"旧新号","k":"write","x":"X","e":41,"s":2,"v":116,"id":"另一号"},{"label":"新单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"旧重试","k":"write","x":"X","e":41,"s":1,"v":114,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true}],
    goal: {"value":{"X":135},"steps":{"新单":"ok","旧重试":"conflict","旧新号":"ok"},"applied":3},
  },
  {
    id: 68, title: "读分数前先查回执",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":214,"id":"联号"},{"label":"新单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":215,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":217,"id":"另一号"}],
      [{"label":"新单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":214,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":215,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":217,"id":"另一号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":214,"id":"联号"},{"label":"旧新号","k":"write","x":"Y","e":41,"s":2,"v":217,"id":"另一号"},{"label":"新单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"旧重试","k":"write","x":"Y","e":41,"s":1,"v":215,"id":"联号"}],
    ],
    choices: [{"policy":"sequence","order":0,"durable":true},{"policy":"receipt","order":1,"durable":true},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"Y":237},"steps":{"新单":"ok","旧重试":"conflict","旧新号":"ok"},"applied":3},
  },
  // 重启后的回执
  {
    id: 69, title: "重启和一封旧信",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"重试号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"重试号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"重试号"},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"重试号"},{"label":"重启","k":"restart","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":107,"id":"重试号"},{"label":"R","k":"read","x":"X"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false}],
    goal: {"value":{"X":145,"Y":200},"steps":{"回单":"replay"},"applied":2,"read":{"R":145}},
  },
  {
    id: 70, title: "旧回执从磁盘回来",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"重试号"},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"重试号"},{"label":"重启","k":"restart","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"重试号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false}],
    goal: {"value":{"Y":246,"X":100},"steps":{"回单":"replay"},"applied":2,"read":{"R":246}},
  },
  {
    id: 71, title: "改过的旧单赶上重启",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":109,"id":"重试号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":109,"id":"重试号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":109,"id":"重试号"},{"label":"重启","k":"restart","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"},{"label":"R","k":"read","x":"X"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"X":147,"Y":200},"steps":{"回单":"conflict"},"applied":2,"read":{"R":147}},
  },
  {
    id: 72, title: "只保留分数的风险",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"重试号"},{"label":"重启","k":"restart","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false}],
    goal: {"value":{"Y":248,"X":100},"steps":{"回单":"conflict"},"applied":2,"read":{"R":248}},
  },
  {
    id: 73, title: "重启前重复一次",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"},{"label":"重启","k":"restart","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":111,"id":"重试号"},{"label":"R","k":"read","x":"X"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false}],
    goal: {"value":{"X":149,"Y":232},"steps":{"回单":"replay"},"applied":3,"read":{"R":149}},
  },
  {
    id: 74, title: "重启后重复一次",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"},{"label":"重启","k":"restart","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"重试号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false}],
    goal: {"value":{"Y":250,"X":133},"steps":{"回单":"replay"},"applied":3,"read":{"R":250}},
  },
  {
    id: 75, title: "重启夹在两任之间",
    orders: [
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":113,"id":"重试号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"重启","k":"restart","x":"X"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":115,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":113,"id":"重试号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"R","k":"read","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":115,"id":"重试号"},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"}],
      [{"label":"原单","k":"write","x":"X","e":41,"s":1,"v":113,"id":"重试号"},{"label":"重启","k":"restart","x":"X"},{"label":"回单","k":"write","x":"X","e":41,"s":1,"v":115,"id":"重试号"},{"label":"R","k":"read","x":"X"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"X":151,"Y":234},"steps":{"回单":"conflict"},"applied":3,"read":{"R":151}},
  },
  {
    id: 76, title: "一次恢复照顾两张单",
    orders: [
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":214,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"重启","k":"restart","x":"Y"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":216,"id":"重试号"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":214,"id":"重试号"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"R","k":"read","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":216,"id":"重试号"},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"}],
      [{"label":"原单","k":"write","x":"Y","e":41,"s":1,"v":214,"id":"重试号"},{"label":"重启","k":"restart","x":"Y"},{"label":"回单","k":"write","x":"Y","e":41,"s":1,"v":216,"id":"重试号"},{"label":"R","k":"read","x":"Y"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"}],
    ],
    choices: [{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false}],
    goal: {"value":{"Y":252,"X":135},"steps":{"回单":"conflict"},"applied":3,"read":{"R":252}},
  },
  // 逐台登记
  {
    id: 77, title: "另一台没有收到交班",
    orders: [
      [{"label":"发牌","k":"grant","e":42},{"label":"登记","k":"mark","x":"X","e":42},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":206,"id":"AY"},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"登记","k":"mark","x":"X","e":42},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":206,"id":"AY"},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":206,"id":"AY"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"登记","k":"mark","x":"X","e":42},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":206,"id":"AY"},{"label":"B","k":"write","x":"X","e":42,"s":1,"v":123,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true}],
    goal: {"value":{"X":123,"Y":228},"steps":{"L":"stale","AY":"stale"},"read":{"RY":228}},
  },
  {
    id: 78, title: "东台保护不了西台",
    orders: [
      [{"label":"发牌","k":"grant","e":44},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":107,"id":"AY"},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":107,"id":"AY"},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":107,"id":"AY"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":107,"id":"AY"},{"label":"B","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":0,"durable":true}],
    goal: {"value":{"Y":225,"X":129},"steps":{"L":"stale","AY":"ok"},"read":{"RY":107}},
  },
  {
    id: 79, title: "封一块还是两块",
    orders: [
      [{"label":"发牌","k":"grant","e":43},{"label":"登记","k":"mark","x":"X","e":43},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"AY"},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"登记","k":"mark","x":"X","e":43},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"AY"},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"AY"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"登记","k":"mark","x":"X","e":43},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":208,"id":"AY"},{"label":"B","k":"write","x":"X","e":43,"s":1,"v":127,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"X":111,"Y":230},"steps":{"L":"ok","AY":"stale"},"read":{"RY":230}},
  },
  {
    id: 80, title: "西台先有新分数",
    orders: [
      [{"label":"发牌","k":"grant","e":45},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":109,"id":"AY"},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":109,"id":"AY"},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":109,"id":"AY"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":109,"id":"AY"},{"label":"B","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":3,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true}],
    goal: {"value":{"Y":229,"X":131},"steps":{"L":"stale","AY":"stale"},"read":{"RY":100}},
  },
  {
    id: 81, title: "逐块登记完成",
    orders: [
      [{"label":"发牌","k":"grant","e":46},{"label":"登记","k":"mark","x":"X","e":46},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"AY"},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"登记","k":"mark","x":"X","e":46},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"AY"},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"AY"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"登记","k":"mark","x":"X","e":46},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":210,"id":"AY"},{"label":"B","k":"write","x":"X","e":46,"s":1,"v":131,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true}],
    goal: {"value":{"X":131,"Y":232},"steps":{"L":"stale","AY":"stale"},"read":{"RY":232}},
  },
  {
    id: 82, title: "把两台读数对齐",
    orders: [
      [{"label":"发牌","k":"grant","e":43},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":111,"id":"AY"},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":111,"id":"AY"},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":111,"id":"AY"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":111,"id":"AY"},{"label":"B","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":0,"durable":true}],
    goal: {"value":{"Y":233,"X":133},"steps":{"L":"stale","AY":"ok"},"read":{"RY":111}},
  },
  {
    id: 83, title: "新任只写过一块",
    orders: [
      [{"label":"发牌","k":"grant","e":47},{"label":"登记","k":"mark","x":"X","e":47},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"AY"},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"登记","k":"mark","x":"X","e":47},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"AY"},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"AY"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"RY","k":"read","x":"Y"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"登记","k":"mark","x":"X","e":47},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"AY","k":"write","x":"Y","e":41,"s":1,"v":212,"id":"AY"},{"label":"B","k":"write","x":"X","e":47,"s":1,"v":135,"id":"B"},{"label":"RY","k":"read","x":"Y"},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"X":115,"Y":234},"steps":{"L":"ok","AY":"stale"},"read":{"RY":234}},
  },
  {
    id: 84, title: "双台分别拒绝旧单",
    orders: [
      [{"label":"发牌","k":"grant","e":48},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":113,"id":"AY"},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":113,"id":"AY"},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":113,"id":"AY"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"RY","k":"read","x":"X"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"AY","k":"write","x":"X","e":41,"s":1,"v":113,"id":"AY"},{"label":"B","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"B"},{"label":"RY","k":"read","x":"X"},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"}],
    ],
    choices: [{"policy":"register","order":3,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true}],
    goal: {"value":{"Y":237,"X":135},"steps":{"L":"stale","AY":"stale"},"read":{"RY":100}},
  },
  // 跨台请求编号
  {
    id: 85, title: "同一编号在两块牌上",
    orders: [
      [{"label":"甲单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"联号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":42,"s":2,"v":248,"id":"乙更新"},{"label":"重启","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"联号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":42,"s":2,"v":248,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"联号"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":42,"s":2,"v":248,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"联号"},{"label":"甲重试","k":"write","x":"X","e":42,"s":1,"v":123,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"X":145,"Y":248},"steps":{"甲重试":"replay","乙重试":"replay"},"applied":4,"read":{"R":145}},
  },
  {
    id: 86, title: "两台同号各收一笔",
    orders: [
      [{"label":"甲单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":44,"s":1,"v":129,"id":"联号"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":44,"s":2,"v":149,"id":"乙更新"},{"label":"重启","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":44,"s":1,"v":129,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":44,"s":1,"v":129,"id":"联号"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":44,"s":2,"v":149,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":44,"s":1,"v":129,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":44,"s":1,"v":129,"id":"联号"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":44,"s":2,"v":149,"id":"乙更新"},{"label":"重启","k":"restart","x":"Y"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":44,"s":1,"v":129,"id":"联号"},{"label":"甲重试","k":"write","x":"Y","e":44,"s":1,"v":225,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false}],
    goal: {"value":{"Y":225,"X":149},"steps":{"甲重试":"ok","乙重试":"replay"},"applied":5,"read":{"R":225}},
  },
  {
    id: 87, title: "重启只影响一块",
    orders: [
      [{"label":"甲单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"联号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"乙更新"},{"label":"重启","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"联号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"联号"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"乙更新"},{"label":"重启","k":"restart","x":"X"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"联号"},{"label":"甲重试","k":"write","x":"X","e":43,"s":1,"v":127,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false}],
    goal: {"value":{"X":147,"Y":230},"steps":{"甲重试":"replay","乙重试":"ok"},"applied":5,"read":{"R":147}},
  },
  {
    id: 88, title: "回执和分数各自独立",
    orders: [
      [{"label":"甲单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":45,"s":1,"v":131,"id":"联号"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":45,"s":2,"v":151,"id":"乙更新"},{"label":"重启","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":45,"s":1,"v":131,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":45,"s":1,"v":131,"id":"联号"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":45,"s":2,"v":151,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":45,"s":1,"v":131,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":45,"s":1,"v":131,"id":"联号"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":45,"s":2,"v":151,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":45,"s":1,"v":131,"id":"联号"},{"label":"甲重试","k":"write","x":"Y","e":45,"s":1,"v":229,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":false}],
    goal: {"value":{"Y":248,"X":151},"steps":{"甲重试":"replay","乙重试":"replay"},"applied":4,"read":{"R":248}},
  },
  {
    id: 89, title: "两块台都收到重试",
    orders: [
      [{"label":"甲单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"联号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":46,"s":2,"v":252,"id":"乙更新"},{"label":"重启","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"联号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":46,"s":2,"v":252,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"联号"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":46,"s":2,"v":252,"id":"乙更新"},{"label":"重启","k":"restart","x":"X"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"联号"},{"label":"甲重试","k":"write","x":"X","e":46,"s":1,"v":131,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true}],
    goal: {"value":{"X":131,"Y":252},"steps":{"甲重试":"ok","乙重试":"replay"},"applied":5,"read":{"R":131}},
  },
  {
    id: 90, title: "另一台的重启不会丢回执",
    orders: [
      [{"label":"甲单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":43,"s":1,"v":133,"id":"联号"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":43,"s":2,"v":153,"id":"乙更新"},{"label":"重启","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":43,"s":1,"v":133,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":43,"s":1,"v":133,"id":"联号"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":43,"s":2,"v":153,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":43,"s":1,"v":133,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":43,"s":1,"v":133,"id":"联号"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":43,"s":2,"v":153,"id":"乙更新"},{"label":"重启","k":"restart","x":"Y"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":43,"s":1,"v":133,"id":"联号"},{"label":"甲重试","k":"write","x":"Y","e":43,"s":1,"v":233,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":true},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false}],
    goal: {"value":{"Y":250,"X":133},"steps":{"甲重试":"replay","乙重试":"ok"},"applied":5,"read":{"R":250}},
  },
  {
    id: 91, title: "双台局部恢复",
    orders: [
      [{"label":"甲单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"联号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":47,"s":2,"v":254,"id":"乙更新"},{"label":"重启","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"联号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":47,"s":2,"v":254,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"},{"label":"乙单","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"联号"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"乙更新","k":"write","x":"Y","e":47,"s":2,"v":254,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"Y"},{"label":"R","k":"read","x":"X"},{"label":"乙重试","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"联号"},{"label":"甲重试","k":"write","x":"X","e":47,"s":1,"v":135,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":2,"durable":false},{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false}],
    goal: {"value":{"X":151,"Y":254},"steps":{"甲重试":"replay","乙重试":"replay"},"applied":4,"read":{"R":151}},
  },
  {
    id: 92, title: "两块牌的最后三封信",
    orders: [
      [{"label":"甲单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":48,"s":1,"v":135,"id":"联号"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":48,"s":2,"v":155,"id":"乙更新"},{"label":"重启","k":"restart","x":"Y"},{"label":"甲重试","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":48,"s":1,"v":135,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":48,"s":1,"v":135,"id":"联号"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":48,"s":2,"v":155,"id":"乙更新"},{"label":"重启乙台","k":"restart","x":"X"},{"label":"甲重试","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":48,"s":1,"v":135,"id":"联号"}],
      [{"label":"甲单","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"},{"label":"乙单","k":"write","x":"X","e":48,"s":1,"v":135,"id":"联号"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"乙更新","k":"write","x":"X","e":48,"s":2,"v":155,"id":"乙更新"},{"label":"重启","k":"restart","x":"Y"},{"label":"R","k":"read","x":"Y"},{"label":"乙重试","k":"write","x":"X","e":48,"s":1,"v":135,"id":"联号"},{"label":"甲重试","k":"write","x":"Y","e":48,"s":1,"v":237,"id":"联号"}],
    ],
    choices: [{"policy":"receipt","order":0,"durable":true},{"policy":"receipt","order":0,"durable":false},{"policy":"receipt","order":1,"durable":false},{"policy":"receipt","order":2,"durable":true}],
    goal: {"value":{"Y":237,"X":155},"steps":{"甲重试":"ok","乙重试":"replay"},"applied":5,"read":{"R":237}},
  },
  // 终场审计
  {
    id: 93, title: "赛后总表",
    orders: [
      [{"label":"发牌","k":"grant","e":42},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":42,"s":2,"v":244,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":42,"s":2,"v":244,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":42,"s":2,"v":244,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":42},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"N","k":"write","x":"X","e":42,"s":2,"v":145,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":42,"s":2,"v":244,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"Y","e":42}],
      [{"label":"发牌","k":"grant","e":42},{"label":"A","k":"write","x":"X","e":41,"s":3,"v":107,"id":"A"},{"label":"登记","k":"mark","x":"X","e":42},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":42,"s":1,"from":"R","delta":12,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":42},{"label":"BY","k":"write","x":"Y","e":42,"s":1,"v":228,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":109,"id":"L"},{"label":"乙终分","k":"write","x":"Y","e":42,"s":2,"v":244,"id":"乙终分"}],
    ],
    choices: [{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":4,"durable":true}],
    goal: {"value":{"X":145,"Y":244},"steps":{"L":"stale"},"read":{"R":107}},
  },
  {
    id: 94, title: "换班窗口",
    orders: [
      [{"label":"发牌","k":"grant","e":44},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":44,"s":2,"v":145,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":44,"s":2,"v":145,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":44,"s":2,"v":145,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":44},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"N","k":"write","x":"Y","e":44,"s":2,"v":246,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":44,"s":2,"v":145,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"X","e":44}],
      [{"label":"发牌","k":"grant","e":44},{"label":"A","k":"write","x":"Y","e":41,"s":4,"v":208,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":44},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":44,"s":1,"from":"R","delta":13,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":44},{"label":"BY","k":"write","x":"X","e":44,"s":1,"v":129,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":210,"id":"L"},{"label":"乙终分","k":"write","x":"X","e":44,"s":2,"v":145,"id":"乙终分"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":4,"durable":true},{"policy":"register","order":0,"durable":true}],
    goal: {"value":{"Y":246,"X":145},"steps":{"L":"stale"},"read":{"R":208}},
  },
  {
    id: 95, title: "旧分被覆盖",
    orders: [
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":43,"s":2,"v":246,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":43,"s":2,"v":246,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":43,"s":2,"v":246,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"N","k":"write","x":"X","e":43,"s":2,"v":147,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":43,"s":2,"v":246,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"Y","e":43}],
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"X","e":41,"s":5,"v":109,"id":"A"},{"label":"登记","k":"mark","x":"X","e":43},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":43,"s":1,"from":"R","delta":14,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":43},{"label":"BY","k":"write","x":"Y","e":43,"s":1,"v":230,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":111,"id":"L"},{"label":"乙终分","k":"write","x":"Y","e":43,"s":2,"v":246,"id":"乙终分"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":4,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"X":147,"Y":246},"steps":{"L":"stale"},"read":{"R":109}},
  },
  {
    id: 96, title: "两面牌都要交接",
    orders: [
      [{"label":"发牌","k":"grant","e":45},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":45,"s":2,"v":147,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":45,"s":2,"v":147,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":45,"s":2,"v":147,"id":"乙终分"}],
      [{"label":"发牌","k":"grant","e":45},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"N","k":"write","x":"Y","e":45,"s":2,"v":248,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":45,"s":2,"v":147,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"X","e":45}],
      [{"label":"发牌","k":"grant","e":45},{"label":"A","k":"write","x":"Y","e":41,"s":6,"v":210,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":45},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":45,"s":1,"from":"R","delta":15,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":45},{"label":"BY","k":"write","x":"X","e":45,"s":1,"v":131,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":212,"id":"L"},{"label":"乙终分","k":"write","x":"X","e":45,"s":2,"v":147,"id":"乙终分"}],
    ],
    choices: [{"policy":"register","order":3,"durable":true},{"policy":"register","order":4,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true}],
    goal: {"value":{"Y":248,"X":147},"steps":{"L":"stale"},"read":{"R":210}},
  },
  {
    id: 97, title: "重启后的总分",
    orders: [
      [{"label":"发牌","k":"grant","e":46},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":46,"s":2,"v":248,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":47,"s":1,"v":248,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":46,"s":2,"v":248,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":47,"s":1,"v":248,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":46,"s":2,"v":248,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":47,"s":1,"v":248,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"N","k":"write","x":"X","e":46,"s":2,"v":149,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":46,"s":2,"v":248,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"乙误写","k":"write","x":"Y","e":47,"s":1,"v":248,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":46},{"label":"A","k":"write","x":"X","e":41,"s":7,"v":111,"id":"A"},{"label":"登记","k":"mark","x":"X","e":46},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":46,"s":1,"from":"R","delta":16,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":46},{"label":"BY","k":"write","x":"Y","e":46,"s":1,"v":232,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":113,"id":"L"},{"label":"乙终分","k":"write","x":"Y","e":46,"s":2,"v":248,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":47,"s":1,"v":248,"id":"乙误写"}],
    ],
    choices: [{"policy":"register","order":4,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true}],
    goal: {"value":{"X":149,"Y":248},"steps":{"L":"stale"},"read":{"R":111}},
  },
  {
    id: 98, title: "同分数的两条路",
    orders: [
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":43,"s":2,"v":149,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":44,"s":1,"v":149,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":43,"s":2,"v":149,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":44,"s":1,"v":149,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":43,"s":2,"v":149,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":44,"s":1,"v":149,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"N","k":"write","x":"Y","e":43,"s":2,"v":250,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":43,"s":2,"v":149,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"乙误写","k":"write","x":"X","e":44,"s":1,"v":149,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":43},{"label":"A","k":"write","x":"Y","e":41,"s":8,"v":212,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":43},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":43,"s":1,"from":"R","delta":17,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":43},{"label":"BY","k":"write","x":"X","e":43,"s":1,"v":133,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":214,"id":"L"},{"label":"乙终分","k":"write","x":"X","e":43,"s":2,"v":149,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":44,"s":1,"v":149,"id":"乙误写"}],
    ],
    choices: [{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":4,"durable":true}],
    goal: {"value":{"Y":250,"X":149},"steps":{"L":"stale"},"read":{"R":212}},
  },
  {
    id: 99, title: "终场审计",
    orders: [
      [{"label":"发牌","k":"grant","e":47},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":47,"s":2,"v":250,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":48,"s":1,"v":250,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"R","k":"read","x":"X"},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":47,"s":2,"v":250,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":48,"s":1,"v":250,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":47,"s":2,"v":250,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":48,"s":1,"v":250,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"N","k":"write","x":"X","e":47,"s":2,"v":151,"id":"N"},{"label":"乙终分","k":"write","x":"Y","e":47,"s":2,"v":250,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"乙误写","k":"write","x":"Y","e":48,"s":1,"v":250,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":47},{"label":"A","k":"write","x":"X","e":41,"s":9,"v":113,"id":"A"},{"label":"登记","k":"mark","x":"X","e":47},{"label":"R","k":"read","x":"X"},{"label":"加分","k":"write","x":"X","e":47,"s":1,"from":"R","delta":18,"id":"加分"},{"label":"登记乙","k":"mark","x":"Y","e":47},{"label":"BY","k":"write","x":"Y","e":47,"s":1,"v":234,"id":"BY"},{"label":"重启","k":"restart","x":"X"},{"label":"L","k":"write","x":"X","e":41,"s":11,"v":115,"id":"L"},{"label":"乙终分","k":"write","x":"Y","e":47,"s":2,"v":250,"id":"乙终分"},{"label":"乙误写","k":"write","x":"Y","e":48,"s":1,"v":250,"id":"乙误写"}],
    ],
    choices: [{"policy":"register","order":1,"durable":true},{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":4,"durable":true},{"policy":"register","order":0,"durable":true}],
    goal: {"value":{"X":151,"Y":250},"steps":{"L":"stale"},"read":{"R":113}},
  },
  {
    id: 100, title: "两块牌都得交对班",
    orders: [
      [{"label":"发牌","k":"grant","e":48},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":48,"s":2,"v":151,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":49,"s":1,"v":151,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"R","k":"read","x":"Y"},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":48,"s":2,"v":151,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":49,"s":1,"v":151,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":48,"s":2,"v":151,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":49,"s":1,"v":151,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"N","k":"write","x":"Y","e":48,"s":2,"v":252,"id":"N"},{"label":"乙终分","k":"write","x":"X","e":48,"s":2,"v":151,"id":"乙终分"},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"乙误写","k":"write","x":"X","e":49,"s":1,"v":151,"id":"乙误写"}],
      [{"label":"发牌","k":"grant","e":48},{"label":"A","k":"write","x":"Y","e":41,"s":10,"v":214,"id":"A"},{"label":"登记","k":"mark","x":"Y","e":48},{"label":"R","k":"read","x":"Y"},{"label":"加分","k":"write","x":"Y","e":48,"s":1,"from":"R","delta":19,"id":"加分"},{"label":"登记乙","k":"mark","x":"X","e":48},{"label":"BY","k":"write","x":"X","e":48,"s":1,"v":135,"id":"BY"},{"label":"重启","k":"restart","x":"Y"},{"label":"L","k":"write","x":"Y","e":41,"s":11,"v":216,"id":"L"},{"label":"乙终分","k":"write","x":"X","e":48,"s":2,"v":151,"id":"乙终分"},{"label":"乙误写","k":"write","x":"X","e":49,"s":1,"v":151,"id":"乙误写"}],
    ],
    choices: [{"policy":"register","order":2,"durable":true},{"policy":"register","order":3,"durable":true},{"policy":"register","order":4,"durable":true},{"policy":"register","order":0,"durable":true},{"policy":"register","order":1,"durable":true}],
    goal: {"value":{"Y":252,"X":151},"steps":{"L":"stale"},"read":{"R":214}},
  },
];
