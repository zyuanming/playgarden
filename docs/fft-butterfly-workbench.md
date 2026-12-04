# 蝶形调试台

12 道原创 FFT 谜题，从 4 点输入拆成奇偶支路，到比较 8 点和 16 点的频谱及复数乘法项。选一张卡，看输入走到哪个支路，再核对输出；在诊断关则挑一个仪表，让同一读数找出所有列出的故障。

- [第 4 关：两张一样高的图](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=4)。频点 1 的功率都是 8，但复数箭头一个向左上，一个向左下。
- [第 7 关：算得对也要合预算](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=7)。三种算法的数字都对，按本关口径分别用 64、24、12 个乘法项。
- [第 12 关：频谱交付审计](https://zyuanming.github.io/playgarden/?game=fft-butterfly-workbench&level=12)。同时满足两个频点和预算，放对一个输出还不够。

游戏采用未归一化、负指数的前向 DFT。正常蝶形将偶位和奇位的子频谱合并为 E + W × O 和 E − W × O，写回相隔 N/2 个槽的两个频点。教学计数中，直接求和每个输出计 N 项，每个蝶形计一项，即使旋转因子是 1。这个计数不是优化实现的运行时间。界面读数最多显示三位小数，验收用未舍入的数值。

玩法、代码、关卡及 SVG 封面均为 Playgarden 原创，随项目按 GPL-3.0-only 发布。开场四点例题参考 [FFT 讲解手稿](https://github.com/zyuanming/tech-articles/blob/91f26b7e9c2c7e82f91958de141076a2eb118ba4/articles/2026-10-09-fft-reuse-symmetry/read.md)；算法背景见 [Cooley 与 Tukey (1965)](https://research.ibm.com/publications/an-algorithm-for-the-machine-calculation-of-complex-fourier-series)。不包含外部图像、音频或第三方游戏代码。
