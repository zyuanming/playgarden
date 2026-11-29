# 缓存书架

从固定的借阅序列和不完整的日志推断书架配置。从空架开始。每次请求，已有这本书就命中；否则计一次未命中，再把书取来。只有书架满了才移出一本。

- FIFO（先入先出）：移出最早放进来的书。命中不改变顺序。
- LRU（最近最少使用）：移出最久没被访问的书。命中也会把书移到最近使用的一端。
- 选格数和规则，逐步回放或跳到末尾。提交时须同时对上未命中总数和标记请求。有的关卡不止一个配置符合。
- 键盘可用 Tab 和 Enter。选择新配置会从空架重新开始，回放可退一步。

现有 100 道原创题。第 2 关复现 `ABACBA` 的教学例子。第 12 关的固定轨迹展示 FIFO 多一个格子却多一次未命中的情况，同时要满足一条标记记录。这不是让未命中尽可能少的优化题，而是找回留下该日志的配置。

- 13–28：对比 FIFO 和 LRU 各自如何处理命中。
- 29–48：未命中总数相同时，用标记请求区分格数。
- 49–68：分辨只符合一条线索的候选配置。
- 69–84：同一日志可以对应两种不同的配置和回放。
- 85–100：有些借阅序列下，FIFO 多一格反而取书更多。最后一关共有 19 次请求。

界面、关卡和封面均为 Playgarden 原作，按仓库 GPL-3.0-only 许可发布，没有引入外部代码或图片。原理参考：[Abrash 软件渲染文章的教学模型](https://zyuanming.github.io/tech-articles/articles/2026-10-23-abrash-software-rendering/read.html)（Quake 实际用的是 rover 分配器）、[Bélády、Nelson 和 Shedler 的 FIFO 研究](https://research.ibm.com/publications/an-anomaly-in-space-time-characteristics-of-certain-programs-running-in-a-paging-machine)。
