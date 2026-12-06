# 摄影社预约台

100 道原创两阶段提交谜题。摄影社要把座位和器材一起预约。你坐在已写入准备记录的名额库，必须用收件和有限的查询电量判断怎么处理当前这笔预约。

- [第 3 关：相同的本地票据](https://zyuanming.github.io/playgarden/?game=photo-booking-desk&level=3)。两条故障历史给名额库的证据一样，远端决定却相反。
- [第 7 关：昨天的成功回执](https://zyuanming.github.io/playgarden/?game=photo-booking-desk&level=7)。回执内容可能正确，却不属于你手里这笔单。
- [第 12 关：旧单已成，新单悬着](https://zyuanming.github.io/playgarden/?game=photo-booking-desk&level=12)。便宜的查询只有准备状态；真正的决定超出电量预算。

- [第 37 关：先查索引](https://zyuanming.github.io/playgarden/?game=photo-booking-desk&level=37)。先拿到索引，再到另一处查正式回执。两步的耗电都要算。
- [第 65 关：拒绝也能指路](https://zyuanming.github.io/playgarden/?game=photo-booking-desk&level=65)。本地拒绝不能直接取消，但随回执附的索引能找到协调台正式决定。
- [第 100 关：同一索引，两条历史](https://zyuanming.github.io/playgarden/?game=photo-booking-desk&level=100)。两份便宜回复都能问到，最后读决定却还差一格电。

前 12 关及存档保持兼容。第 13–36 关练习辨认回执与预算；第 37–80 关比较用索引绕查和直接查询；第 81–100 关增加三站有序查询。索引只提供记录位置，不能作为确认或取消的凭据；查过的路线可从最后一站逐步撤销。

本关的正式决定来自协调台的持久记录；器材库可转交带有该记录来源的回执。单个准备票、旧单的回执或未经这个正式流程确认的本地拒绝，都不是当前事务的全局决定。在本关的恢复规则中，取消只是应用已记录的全局中止，不能由名额库自行生成决定。预算内能查证时先办理，等价路线优先最省电；查不到时保留准备占位。留座会让下一位申请者等候，这就是故障时可能出现的阻塞。

场景取自 YuanMing 的两阶段提交教学构思；游戏文字、关卡、代码和封面是 Playgarden 原创，按项目 GPL-3.0-only 发布。协议背景见 Gray 与 Lamport 的 [Consensus on Transaction Commit，第 3 节](https://arxiv.org/abs/cs/0408036)。未附原稿、外部视听素材或第三方代码。
