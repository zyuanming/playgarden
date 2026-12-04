# 交班记分台

选一张方案卡，按到达顺序逐条处理，直到记分牌、事件结果和读数同时符合目标。发牌方记录的是已发出的任期，不代表每块记分牌都知道这个任期。

两种交班方式：显式登记在新负责人读取前更新记分牌上的任期，只接收与登记任期一致的写入；首次写入方式则在较高任期的写入到达且成功时才更新任期。后者不把发牌本身当作更新。游戏中的写入替换完整分数，不是增量指令；顺序号的比较只用于相应规则。

- [第 4 关](https://zyuanming.github.io/playgarden/?game=scoreboard-handoff&level=4)：两次写入均成功，也可能因为快照读早了丢掉 10 分。
- 第 9 关：同一记分牌、任期、请求编号、顺序与写入值相同，重试重放原回复；不改变当前分数，不计新提交。
- 第 11 关：任期检验按记分牌分别执行，不提供跨记分牌的原子事务。
- 第 12 关：最终分数正确也不够，回看旧快照与重启后的任期。只恢复分数会丢掉登记、顺序与回执，现场客户端的读数并未清除。

现有 100 道原创关卡，保留原有 1–12 关的题目和存档。13–44 从发牌、登记和快照，逐步过渡到比对同任期与跨任期的顺序号；45–76 加入局部重启、请求编号和持久回执；77–100 处理两块独立记分牌与多条件审计。

[第 100 关](https://zyuanming.github.io/playgarden/?game=scoreboard-handoff&level=100)里，两条时间线最后都能报出 X 151、Y 252，早读的那条却只能读到旧的 Y 200。还有一种方案得到相同总分，但放过了本应拒绝的旧写入。要逐项核对，不能只看结算。

点按，或用 Tab 和 Enter 选择方案、逐条处理、回看已运行的事件。未结束的回放保存于当前浏览器。此作是确定性教学模型，不是现成的分布式锁实现。

规则、关卡、程序和矢量封面为 Playgarden 原创，GPL-3.0-only，未引入外部代码或图片。记分牌例子与背景来自[租约与交班](https://zyuanming.github.io/tech-articles/articles/2026-10-12-leases-fencing-old-worker/read.html)和[防止旧写入](https://zyuanming.github.io/tech-articles/articles/2026-10-23-fencing-stale-writers/read.html)，另见 [Chubby 论文 §2.4](https://research.google.com/archive/chubby-osdi06.pdf#page=5)。
