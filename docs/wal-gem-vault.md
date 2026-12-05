# 宝石仓库

100 道原创断电恢复谜题。从 A 仓向 B 仓转 30 颗宝石，玩家决定先保存什么、何时发成功回执，也可以在任意一步模拟断电。恢复关开始于已断电的盘面；用留存的日志重做修改，再倒序撤销未提交的事务。

- [第 3 关：成功提示亮早了](https://zyuanming.github.io/playgarden/?game=wal-gem-vault&level=3)。两条路线最后的日志、盘面和回执都一样，中途断电却只有一条能兑现承诺。
- [第 11 关：落稳的第六条](https://zyuanming.github.io/playgarden/?game=wal-gem-vault&level=11)。两台机器的物理页同为 A 80 / B 40，只差一条已落稳的提交，恢复出的账不同。
- [第 12 关：宝石仓库终检](https://zyuanming.github.io/playgarden/?game=wal-gem-vault&level=12)。恢复进行到第 7 步再断电，保留当时的物理页和同一份日志，开机重新恢复。

- [第 88 关：最后一条决定留下什么](https://zyuanming.github.io/playgarden/?game=wal-gem-vault&level=88)。两台机器的页同为 A 85 / B 101，其中一台缺少落稳的提交 #10，需要完整撤回第三笔。
- [第 100 关：撤到中间再从头查账](https://zyuanming.github.io/playgarden/?game=wal-gem-vault&level=100)。第 9 次写页后在撤销过程中断电，再从 A 83 / B 97 恢复。

前 12 关与原存档保持不变。第 13–56 关更换四份日志账本，练习页版本、落稳顺序和成功回执；第 57–100 关对照两台机器、撤销同一页上的多处改动，并处理恢复中再次断电。

游戏只模拟串行事务、完整且连续的持久日志前缀、原子页写、日志始终保留及独占恢复。页写入前先让对应日志落稳，承诺成功前先让提交记录落稳。这里的回执承诺断电后仍可恢复；数据库若显式使用[异步提交](https://www.postgresql.org/docs/current/wal-async-commit.html)，承诺不同。省略并发、写入撕裂和真实数据库的恢复元数据；回放及审计写入次数是本游戏规则，不是对真实数据库实现的描述。所有状态仅在游戏模拟中使用。

玩法、代码、关卡和封面为原创，按本项目 GPL-3.0-only 发布。两座宝石仓及首笔转账的例子源于[预写日志讲解手稿](https://github.com/zyuanming/tech-articles/blob/af16232394fcf409b14edcd8c030f9d4f8e124ce/articles/2026-10-12-wal-crash-recovery/read.md)（文章文本 CC BY 4.0）；写入顺序与重做背景可参阅 [PostgreSQL 的 WAL 文档](https://www.postgresql.org/docs/current/wal-intro.html)。未使用文章插图、外部素材或附带代码。
