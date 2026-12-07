# 旋钮校验台

100 道原创谜题。转轴外面的环带各写一位。跨格时，读头可能先后越界；先拼出各位的读数，再按这张码盘查屏幕格号。选码盘时要检查标签是否重复、相邻两格是否只变一位。圆盘首尾也相邻，有挡块的标尺则没有这条接缝。

- [第 2 关](https://zyuanming.github.io/playgarden/?game=gray-dial-inspector&level=2)：相同的读头先过界，换一张盘，屏幕读数就不同。
- [第 6 关](https://zyuanming.github.io/playgarden/?game=gray-dial-inspector&level=6)：截短码盘，前五道接缝依然合格，末格回 0 却一下变了三位。
- [第 7 关](https://zyuanming.github.io/playgarden/?game=gray-dial-inspector&level=7)：两张盘都能闭环，但同一个字样可能对应不同格号。
- [第 12 关](https://zyuanming.github.io/playgarden/?game=gray-dial-inspector&level=12)：只收到一拍，稳定位置、读头故障和漏采样之后的运动记录都可能和它相符。

- [第 89 关](https://zyuanming.github.io/playgarden/?game=gray-dial-inspector&level=89) 和 [第 95 关](https://zyuanming.github.io/playgarden/?game=gray-dial-inspector&level=95)：同样四份记录，补回一拍，可能性从两份缩到一份。
- [第 100 关](https://zyuanming.github.io/playgarden/?game=gray-dial-inspector&level=100)：四位读头、三拍观测，找出唯一与整段采样匹配的记录。

这是理想化的编码读头模型，不模拟机械抖动或真实传感器时序。教学参考 [YuanMing 的格雷码文章](https://github.com/zyuanming/tech-articles/blob/main/articles/2026-10-13-gray-code-one-bit/read.md)与 [Frank Gray 的专利](https://patents.google.com/patent/US2632058A/en)。代码、关卡与封面均为原创，未使用第三方源码或素材。
