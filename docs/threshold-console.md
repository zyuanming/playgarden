# 双门槛控制台

100 道原创谜题。观察读数、预测状态，或者用多卷不完整的记录找回正确的控制设定。温度够高才开、够低才关；宝箱提示则是够近才显示、够远才隐藏。两道门槛之间沿用上一拍状态。

- [第 2 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=2)：两次走到距离 6.0，为什么一次显示、另一次隐藏？
- [第 7 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=7)：越线一拍还不够；需要连续两拍。
- [第 9 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=9)：找到被擦掉的第一拍。
- [第 12 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=12)：只看结尾会把四块板都当成正确；用途中留下的状态分辨。

游戏采用确定的软件规则。读数内部按整数十分位表示；刚好碰到门槛就计入切换条件，严格在两条线之间才保留原状态。连续多拍模式遇到任何不请求切换的读数就将计数清零。没有记录的输出不参与核对。

教学参考 [YuanMing 的双门槛文章](https://github.com/zyuanming/tech-articles/blob/main/articles/2026-10-13-schmitt-two-thresholds/read.md)及 [TI 的概念说明](https://www.ti.com/document-viewer/lit/html/scea046)。不模拟真实硬件噪声或响应延迟。代码、关卡及封面均为原创，没有引入第三方素材或源码。

## 在宝箱边试一次

第 2 关的状态可以只看中间三拍：第 5 拍离宝箱 6.0，沿用刚才的显示状态；第 6 拍到 7.0，触发隐藏；第 7 拍回到 6.0，仍然隐藏。要重新显示，得走到 5.0 或更近。温度题同样有一段保留区：若 28.0 开启、26.0 关闭，只有严格介于 26.0 和 28.0 之间的读数才沿用状态。

## 进阶练习

- 第 13–30 关：比较不同输出轨迹，从碰线即切到连续两拍、三拍才切换。
- 第 31–46 关：找回第一拍的读数，它必须和后面一、两拍一起触发切换。
- 第 47–76 关：合看两卷记录，分别辨认开启线和关闭线。
- 第 77–100 关：每个错误方案只在一卷里露出破绽。[第 100 关](https://zyuanming.github.io/playgarden/?game=threshold-console&level=100) 的四个方案每卷结尾都一样，靠中途留下的状态才能分辨。
