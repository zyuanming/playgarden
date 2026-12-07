# 双门槛控制台

12 道原创谜题。观察读数、预测状态，或者用多卷不完整的记录找回正确的控制设定。温度够高才开、够低才关；宝箱提示则是够近才显示、够远才隐藏。两道门槛之间沿用上一拍状态。

- [第 2 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=2)：两次走到距离 6.0，为什么一次显示、另一次隐藏？
- [第 7 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=7)：越线一拍还不够；需要连续两拍。
- [第 9 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=9)：找到被擦掉的第一拍。
- [第 12 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=12)：只看结尾会把四块板都当成正确；用途中留下的状态分辨。

游戏采用确定的软件规则。读数内部按整数十分位表示；刚好碰到门槛就计入切换条件，严格在两条线之间才保留原状态。连续多拍模式遇到任何不请求切换的读数就将计数清零。没有记录的输出不参与核对。

教学参考 [YuanMing 的双门槛文章](https://github.com/zyuanming/tech-articles/blob/main/articles/2026-10-13-schmitt-two-thresholds/read.md)及 [TI 的概念说明](https://www.ti.com/document-viewer/lit/html/scea046)。不模拟真实硬件噪声或响应延迟。代码、关卡及封面均为原创，没有引入第三方素材或源码。
