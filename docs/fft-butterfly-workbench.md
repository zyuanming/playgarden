# 蝶形调试台

100 道原创 FFT 谜题，从 4 点输入拆成奇偶支路，到比较 8 点和 16 点的频谱及复数乘法项。选一张卡，看输入走到哪个支路，再核对输出；在诊断关则挑一个仪表，让同一读数找出所有列出的故障。

- [第 4 关：两张一样高的图](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=4)。频点 1 的功率都是 8，但复数箭头一个向左上，一个向左下。
- [第 7 关：算得对也要合预算](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=7)。三种算法的数字都对，按本关口径分别用 64、24、12 个乘法项。
- [第 12 关：频谱交付审计](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=12)。同时满足两个频点和预算，放对一个输出还不够。

- [第 75 关：十六点的功率探头](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=75)。把功率表放对位置，就能检测两种排线故障。
- [第 81 关：找到所有坏板](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=81)。功率表能找出两块坏板，却会放过反向旋转的第三块。
- [第 100 关：频谱交付总验收](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=100)。两种接错的卡各只错一个频点；逐项计算虽然都算对了，但预算只给 32 项。

前 12 关及其存档保持不变。第 13–52 关练习奇偶拆分、共轭与成对排线，第 53–60 关比较同一份频谱的计算成本，第 61–84 关选择能抓出多种故障的探头，最后 16 关同时验收两个频点和预算。

游戏采用未归一化、负指数的前向 DFT。正常蝶形将偶位和奇位的子频谱合并为 E + W × O 和 E − W × O，写回相隔 N/2 个槽的两个频点。教学计数中，直接求和每个输出计 N 项，每个蝶形计一项，即使旋转因子是 1。这个计数不是优化实现的运行时间。界面读数最多显示三位小数，验收用未舍入的数值。

玩法、代码、关卡及 SVG 封面均为 Playgarden 原创，随项目按 GPL-3.0-only 发布。开场四点例题参考 [FFT 讲解手稿](https://github.com/zyuanming/tech-articles/blob/91f26b7e9c2c7e82f91958de141076a2eb118ba4/articles/2026-10-09-fft-reuse-symmetry/read.md)；算法背景见 [Cooley 与 Tukey (1965)](https://research.ibm.com/publications/an-algorithm-for-the-machine-calculation-of-complex-fourier-series)。不包含外部图像、音频或第三方游戏代码。
