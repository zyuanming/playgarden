# 摊位票账

100 道原创审计谜题。在校园市集审查票数。每个账本格只存一个连续区段的总票数：把覆盖目标的块拼起来核对收据；票数变化时，只给包含该摊位的块记账。选中方案可预览报数，提交后对照覆盖、更新和票号三个条件。

- [第 3 关](https://zyuanming.github.io/playgarden/?game=fenwick-stall-ledger&level=3)：两份收据都报 18，哪张多算了零票摊位？
- [第 7 关](https://zyuanming.github.io/playgarden/?game=fenwick-stall-ledger&level=7)：只有 13 个摊位时，第 16 格不存在。
- [第 10 关](https://zyuanming.github.io/playgarden/?game=fenwick-stall-ledger&level=10)：从 0 开始的票号刚好落到分界线。
- [第 12 关](https://zyuanming.github.io/playgarden/?game=fenwick-stall-ledger&level=12)：两次改票、两张收据，再找一张票的归属。

- [第 35 关](https://zyuanming.github.io/playgarden/?game=fenwick-stall-ledger&level=35)：两次改票相互抵消，最终报数一样，但第 10 格中途应该减一。
- [第 57 关](https://zyuanming.github.io/playgarden/?game=fenwick-stall-ledger&level=57)：两份收据同时漏了同一块，差值不变。这不能通过两份独立的覆盖审计。
- [第 100 关](https://zyuanming.github.io/playgarden/?game=fenwick-stall-ledger&level=100)：四个方案都报 7 张。对照两笔改票、两份收据和边界票号，找出唯一能结账的方案。

第 i 格覆盖的长度是 i 的二进制最右侧的 1 所代表的值。前缀查询按这一长度递减取块，改票沿相反的更新跳步找到包含该摊位的格。票号查找在非负计数的账本中寻找第一个“累计票数严格超过该票号”的摊位。这里的收据按覆盖规则审计，不能只比较数字，也不能用过期账本核对票号。

玩法以 [YuanMing 公开文章里的校园市集](https://github.com/zyuanming/tech-articles/blob/main/articles/2026-10-12-fenwick-binary-ledger/read.md) 为教学起点。数据结构参考 [Peter M. Fenwick 的论文](https://doi.org/10.1002/spe.4380240306)；反向查找参考[后续技术报告](https://www.cs.auckland.ac.nz/~peter-f/FTPfiles/TechRep110.pdf)。代码、关卡和封面均为原创，没有引入第三方源码或素材。
