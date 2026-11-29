# 环形分单

在 0 到 99 的环上，每个包裹顺时针交给第一个遇到的站点标记。如果包裹恰好落在标记上，直接交给这个站；如果前面没有标记，就绕回零点继续找。

选一个方案，新增 D 站的标记或撤下旧站的所有标记。试算会列出每个包裹的旧站、新站和新标记。地点变了但实体站没变，不算换站。同一站有几个标记都共享同一个负载上限。提交前应同时检查换站箱数、标记包裹去向和单站上限。部分题目不止一个正确方案。键盘可用 Tab 与 Enter。

首批有 12 道原创题，覆盖跨零点、恰好落在标记、双标记、一站整体撤销和总负载。第 1 关使用 [一致性哈希文章](https://zyuanming.github.io/tech-articles/articles/2026-10-11-consistent-hashing-ring/read.html)中的示例。本游戏只演示位置分配，每个包裹一份，不模拟副本同步或真实流量。

界面、关卡、封面为 Playgarden 原作，GPL-3.0-only；无外部素材或代码。原理参考：[Karger 等人的一致性哈希论文](https://people.csail.mit.edu/karger/Papers/web.pdf)和 [Dynamo 论文第 4.2 节](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)。
