# Third-party notices

Current project-authored and validly relicensable Playgarden contributions are licensed GPL-3.0-only; see LICENSE and docs/licensing.md. Previously distributed MIT versions retain their original grants. Third-party components below retain their own licenses and copyrights; this is not a claim of exclusive ownership or a blanket relabeling of those components. This inventory covers direct dependencies, not a claim that every future candidate game or asset has been audited. Installed packages retain their upstream license files. See package-lock.json for exact resolved versions.

| Package                                                   | License    | Upstream                                           |
| --------------------------------------------------------- | ---------- | -------------------------------------------------- |
| React / React DOM                                         | MIT        | https://github.com/facebook/react                  |
| Three.js                                                  | MIT        | https://github.com/mrdoob/three.js                 |
| lucide-react                                              | ISC        | https://github.com/lucide-icons/lucide             |
| Vite                                                      | MIT        | https://github.com/vitejs/vite                     |
| TypeScript                                                | Apache-2.0 | https://github.com/microsoft/TypeScript            |
| Vitest                                                    | MIT        | https://github.com/vitest-dev/vitest               |
| Prettier                                                  | MIT        | https://github.com/prettier/prettier               |
| Testing Library                                           | MIT        | https://github.com/testing-library                 |
| jsdom                                                     | MIT        | https://github.com/jsdom/jsdom                     |
| Playwright                                                | Apache-2.0 | https://github.com/microsoft/playwright            |
| @types/node, @types/react, @types/react-dom, @types/three | MIT        | https://github.com/DefinitelyTyped/DefinitelyTyped |

The project does not import Three.js example assets. Slant is the first source-adapted game; other entries in docs/OPEN_SOURCE_RESOURCES.md remain candidates, not bundled dependencies.

Catalog art: AI-generated original artwork commissioned for Playgarden, generated using OpenAI image generation on 2026-10-04. No external licensed character, game logo, or stock image is used. Geometry and gameplay content are original. System fonts are used; no font files are bundled.

Redistributors must retain relevant upstream notices when distributing dependency code. The dependency license texts are included in node_modules after npm ci; a license inventory is not a substitute for those texts.


## Simon Tatham’s Slant (MIT)

Fixed source: https://github.com/notpeter/sgtatham-puzzles/blob/a7c7826bce5cbb9b9c337c11b9b7f8b278e76fba/slant.c

Adapted filled-grid, clue generation/removal and description encoding in scripts/slant/adapted-generator.mjs. Original source retained in vendor/sgtatham-slant/slant.c; own RNG, solver, UI and levels. No third-party assets imported. Full notice also shipped as public/slant-LICENCE.txt.

This software is copyright (c) 2004-2024 Simon Tatham.

Portions copyright Richard Boulton, James Harvey, Mike Pinna, Jonas
Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd
Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael
Quevillon, Asher Gordon, Didi Kohen and Ben Harris.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## 花簇消除（Same Game）

本项目自行实现同类连通消除、重力及空列压紧规则；生成器、100 关题库、中文教学与 `public/samegame-art.webp` 程序化插画均为原创并沿用本项目 GPL-3.0-only 许可。不包含第三方 Same Game 代码、关卡、美术、字体或音频。完整生成与独立验证范围见 `docs/samegame-campaign.md`。


## 煎饼翻排（原创实现）

前缀反转排序是数学机制参考，不引入外部游戏代码、论文图表或商业素材。`src/games/pancake*`、`PancakeKitchen.tsx`、生成器、固定排列题库、说明和 `public/pancake-art.webp` 均为本项目原创，遵循仓库 GPL-3.0-only 许可。卡片图由原创 `scripts/pancake/art.svg` 渲染，不使用外部字体、图片或网络请求。图形仅表达大小不同的煎饼、盘子和翻转方向。

机制背景：W. H. Gates 与 C. H. Papadimitriou，1979，Bounds for sorting by prefix reversal，DOI https://doi.org/10.1016/0012-365X(79)90068-2。引用只说明数学背景，不把论文视为软件或素材许可证。所有最短距离由本仓库自产完整 BFS 与独立 Python 验证器重算。

## 星雾探测（原创 Black Box 规则实现）

规则核对固定到 Simon Tatham's Portable Puzzle Collection 快照 `a7c7826bce5cbb9b9c337c11b9b7f8b278e76fba`。只读参考 `blackbox.c` 与 `puzzles.but` 的 Black Box 章节，用于明确入口、正前吸收与前侧转向的优先级；完整快照文件、来源校验和 MIT 许可保留在 `vendor/sgtatham-blackbox/`，许可同时随生产产物分发为 `public/blackbox-LICENCE.txt`。上游 Black Box 模块由 James Harvey 贡献；机制历史见上游文档，不把商业原版品牌、包装或关卡当作 MIT 素材。

Playgarden 的 TypeScript 游戏规则实现、Python 独立求解器、7 章 100 个 D4 非同构题、中文教程、界面、`scripts/blackbox/art.svg` 与由其渲染的 `public/blackbox-art.webp` 均为原创。本游戏不移植上游生成器或关卡，不载入外部美术、字体、音频，也不执行上游源码。完整上游 MIT 版权及许可文本见本文件前述 Simon Tatham 节和独立 `blackbox-LICENCE.txt`；该声明不会替代许可证正文。

## open-gomoku: actual TypeScript source adaptation

- Upstream: https://github.com/tombelieber/gomoku
- Fixed commit: `0d8f81e687a04c729b1dfe5b0ce028295528cc17`
- Copyright (c) 2026 open-gomoku Contributors. MIT License.
- Actual adapted code: `engine/src/board.rs`, `engine/src/ai.rs`, `engine/src/eval.rs`, now `src/games/gomokuLogic.ts` and `gomokuAi.ts`. Original reference copies and byte hashes: `vendor/open-gomoku/`.
- Full unchanged permission/disclaimer: `vendor/open-gomoku/LICENSE`, also shipped as `public/gomoku-LICENSE.txt`.
- Changes: full winning segments, immutable/replay-validated state, exhaustive immediate tactics before truncation, deterministic iterative alpha-beta, budget and cancellable Worker lifecycle. Original UI, SVG/CSS artwork, tutorial corpus, storage and accessibility integration.
- No upstream web UI, remote fonts, analytics, images, accounts, PWA, package dependencies or WASM binary copied. See `docs/gomoku/port-provenance.md` for function mapping and limitations.

MIT License

Copyright (c) 2026 open-gomoku Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## xiangqi.js (China-chess rules, BSD-2-Clause)

The Chinese-chess rules in `src/vendor/xiangqi/xiangqiCore.js` are adapted from lengyanyu258/xiangqi.js at `f9019ac2303d4b80ef0b82fd0515bfb55a80a62b`. The exact upstream `xiangqi.js` and LICENSE are retained in `docs/upstream/xiangqi.js/`; complete notices are also distributed as `public/xiangqi-LICENSE.txt` and linked in the game. Original upstream credits include Jeff Hlywa and lengyanyu258. Upstream portions retain BSD-2-Clause; Playgarden modifications are GPL-3.0-only. The original BSD grant is not relabeled as MIT or GPL.

Changes: ES-module export and narrow typed API, strict FEN integer/digit validation, no king captures, side-effect-free opponent pseudo-move query, repaired legal perft and attack query. The application supplies its own terminal/adjudication layer, including explicitly labeled casual threefold/120-ply rules, rather than claiming full tournament repetition adjudication. UI, SVG artwork, puzzles, persistence and bounded beginner search are original Playgarden code. No third-party game assets, trackers, fonts, account or online engine services are bundled.

Copyright (c) 2017, Jeff Hlywa (jhlywa@gmail.com)
Copyright (c) 2019-2023, lengyanyu258 (lengyanyu258@outlook.com)
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice,
   this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.

## markstent/runner (movement, generator and runner modules, MIT)

Cloudrunner directly adapts eight pure/procedural modules from Mark Stent's runner at commit `22a0d0dd74f880025559235bf6139a85316da821`: player, track, collision, game state, scoring, difficulty, input and audio. Exact original editable files are in `docs/upstream/cloudrunner/`; the fixed-file manifest is in `vendor/cloudrunner/source-manifest.json`. Copyright (c) 2026 Mark Stent. Complete MIT text is preserved in `vendor/cloudrunner/LICENSE`, `docs/upstream/cloudrunner/LICENSE` and `public/cloudrunner-LICENSE.txt`, linked visibly in the game. Upstream portions retain MIT; Playgarden modifications and original route, Canvas art, interface and campaign are GPL-3.0-only.

No avatar.glb, BrainStem/Poser model, avatarModel.ts, external image, font, music or commercial Temple Run asset is included. The title, courier and garden graphics are original procedural artwork. This is an original game inspired by an established runner mechanic, with no affiliation claim. See `docs/cloudrunner.md` for exact adaptations and limitations.

## Breakout collision geometry

`src/vendor/breakout/geometry.ts` adapts segment intersection from `game.js` and paddle response from `breakout.js` in Jake Gordon's javascript-breakout, commit eed59e2affa9423b93d2ac8ff93061bb88b33284. Full MIT notice: [breakout-LICENSE.txt](./breakout-LICENSE.txt). We changed face selection to compare earliest hits, bounded iteration, and constrained the minimum vertical bounce. Original levels and UI are Playgarden GPL-3.0-only. No upstream sounds (separately CC BY-ND 2.0), artwork, fonts, HTML, DOM shims or runner are included.

## Snake movement core

`src/vendor/snake/core.ts` is adapted from Patrick Gillespie's JavaScript-Snake, fixed commit `7c80eddde2de6af669e6ae5133ba8ae60a8d7fb9`, `src/js/snake.js` setDirection/go/eatFood. Full MIT notice is preserved in `src/vendor/snake/LICENSE.txt` and the distributed [snake-LICENSE.txt](./snake-LICENSE.txt). The adaptation retains direction encoding, tail-vacancy movement and food-growth collision semantics, replaces DOM-linked body nodes with immutable cell IDs, validates a bounded turn queue, and replaces random retries with finite empty-cell selection. Upstream artwork, old DOM runtime and third-party z-index snippet are excluded. Playgarden's original interface and storage integration are GPL-3.0-only.

## javascript-tetris / 落块花园

Jake Gordon and contributors; https://github.com/jakesgordon/javascript-tetris/tree/e5c0c42f7dac0f3514a55eff656c6e22e95d68ed

Actual adaptation of bitmask pieces, eachblock, occupied, locking and row removal from index.html. Fixes row-zero omission; original interface and artwork. No texture.jpg or stats.js is included.

Copyright (c) 2011, 2012, 2013, 2014, 2015, 2016 Jake Gordon and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.




## Flood / 染色花园

Source: https://github.com/chrisboyle/sgtpuzzles/tree/d1e10eb57dd80af4999e698a9ab31f546e9a0b9d

The MIT flood.c queue-fill, completed-grid check and legal-move guards are ported into src/games/floodLogic.ts. Original campaign, exact BFS hints, storage, artwork and UI are Playgarden additions under GPL-3.0-only. No Android, Google Play graphics, upstream sound or artwork is included. Complete unmodified source and licence are retained in vendor/sgtatham-flood/.

This software is copyright (c) 2004-2024 Simon Tatham.

Portions copyright Richard Boulton, James Harvey, Mike Pinna, Jonas
Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd
Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael
Quevillon, Asher Gordon, Didi Kohen, Ben Harris, Chris Boyle and
Phil Tunstall.

The notice below applies to the source as distributed at
https://github.com/chrisboyle/sgtpuzzles and does not apply to
the additional graphics distributed in the Google Play Store
version.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## Light Up / 灯照花园

Source: https://github.com/chrisboyle/sgtpuzzles/tree/d1e10eb57dd80af4999e698a9ab31f546e9a0b9d

Ray traversal (list_lights), accumulated illumination (set_light), orthogonal lamp count (number_correct) and the three-part completion condition (grid_correct) are adapted into src/games/akariLogic.ts. Original 36-puzzle campaign, bounded search, UI and SVG artwork are Playgarden additions under GPL-3.0-only. No upstream assets, fonts, network code, Android runtime or sound is included. Full unchanged upstream source and licence: vendor/sgtatham-lightup/.

This software is copyright (c) 2004-2024 Simon Tatham.

Portions copyright Richard Boulton, James Harvey, Mike Pinna, Jonas
Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd
Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael
Quevillon, Asher Gordon, Didi Kohen, Ben Harris, Chris Boyle and
Phil Tunstall.

The notice below applies to the source as distributed at
https://github.com/chrisboyle/sgtpuzzles and does not apply to
the additional graphics distributed in the Google Play Store
version.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## Galaxies / 星系分区

Source: https://github.com/chrisboyle/sgtpuzzles/tree/d1e10eb57dd80af4999e698a9ab31f546e9a0b9d

space_opposite_dot and check_complete are substantially adapted into src/games/galaxiesLogic.ts: rotated counterpart, connected-component unions, bounding-box centre, adjacent-dot exclusion and cellwise symmetry. Cell assignments imply borders, so redundant internal edges are not representable. Original campaign generator, bounded domain solver, UI and SVG artwork are Playgarden additions under GPL-3.0-only. Full unchanged upstream source and licence: vendor/sgtatham-galaxies/. No Android runtime, upstream assets, fonts, sound or network code is included.

This software is copyright (c) 2004-2024 Simon Tatham.

Portions copyright Richard Boulton, James Harvey, Mike Pinna, Jonas
Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd
Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael
Quevillon, Asher Gordon, Didi Kohen, Ben Harris, Chris Boyle and
Phil Tunstall.

The notice below applies to the source as distributed at
https://github.com/chrisboyle/sgtpuzzles and does not apply to
the additional graphics distributed in the Google Play Store
version.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Magnets / 磁极拼图

Simon Tatham and contributors, MIT. Source pinned to chrisboyle/sgtpuzzles commit d1e10eb57dd80af4999e698a9ab31f546e9a0b9d.

OPPOSITE, count_rowcol, check_rowcol and check_completion are substantially adapted into src/games/magnetsLogic.ts. Whole-domino state enforces opposite terminals or paired neutral cells; both row/column pole counts and orthogonal equal-pole exclusions determine completion. Original paired-domain bounded solver, campaign generator, UI and SVG artwork are Playgarden additions under GPL-3.0-only. Full unchanged source and licence are in vendor/sgtatham-magnets/. No Android runtime or Play Store graphics are included.

This software is copyright (c) 2004-2024 Simon Tatham.

Portions copyright Richard Boulton, James Harvey, Mike Pinna, Jonas
Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd
Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael
Quevillon, Asher Gordon, Didi Kohen, Ben Harris, Chris Boyle and
Phil Tunstall.

The notice below applies to the source as distributed at
https://github.com/chrisboyle/sgtpuzzles and does not apply to
the additional graphics distributed in the Google Play Store
version.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Signpost (arrow-ray number chains)

Source: Simon Tatham and contributors, Signpost in chrisboyle/sgtpuzzles.
Fixed commit: d1e10eb57dd80af4999e698a9ab31f546e9a0b9d.
Source: https://github.com/chrisboyle/sgtpuzzles/blob/d1e10eb57dd80af4999e698a9ab31f546e9a0b9d/app/src/main/jni/signpost.c

MIT rule adaptation: eight-way arrow rays, connected consecutive-number constraints and completion validation. Original Playgarden interface, generator, hints, storage and 30 levels; no upstream graphics, sounds or fonts. Full source and unchanged licence: vendor/sgtatham-signpost. See docs/signpost-provenance.md.

This software is copyright (c) 2004-2024 Simon Tatham.

Portions copyright Richard Boulton, James Harvey, Mike Pinna, Jonas
Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd
Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael
Quevillon, Asher Gordon, Didi Kohen, Ben Harris, Chris Boyle and
Phil Tunstall.

The notice below applies to the source as distributed at
https://github.com/chrisboyle/sgtpuzzles and does not apply to
the additional graphics distributed in the Google Play Store
version.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Ataxx (clone, leap and neighbor conversion)

Source: kz04px/libataxx, fixed commit 4226c26dd11a1f74be708882ece6fd9dc96c767b.
https://github.com/kz04px/libataxx/tree/4226c26dd11a1f74be708882ece6fd9dc96c767b

MIT source adaptation: legal moves, clone/jump update, eight-neighbor conversion, forced pass and terminal results. Original Playgarden interface, 30 lessons, bounded AI, saves and vector artwork. Full unchanged source excerpts and license: vendor/libataxx. Details: docs/ataxx-provenance.md.

MIT License

Copyright (c) 2019 kz04px

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Loopover (whole-row and whole-column cyclic shifts)

Actual core adaptation from Janis Pritzkau, Loopover, fixed commit e4da7c57841e71beb5035bd4025c66216eec2b69.
https://github.com/janispritzkau/loopover/blob/e4da7c57841e71beb5035bd4025c66216eec2b69/src/game/board.ts

Original source and MIT license retained in vendor/janis-loopover. Only modular line shifts and solved-order rules were adapted; Playgarden supplies the interface, 18 authored levels, validated saves, hint route and original SVG artwork. See docs/loopover-source.md.

MIT License

Copyright (c) 2020 Janis Pritzkau

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Server Survival: full original local integration

Server Survival original full-game integration uses the upstream MIT sources at pshenok/server-survival commit 7804e5969e28267cd33837e023eb46fa65da72b7 (Copyright (c) 2025 Kostyantyn Pshenychnyy). All 25 original levels, 26 services and original objectives are retained. Exact source snapshots and attribution: vendor/server-survival-full/. Full public license: server-survival-full/LICENSE.txt. Code-generated geometry and embedded SVG remain under the same source license; all upstream audio and binary artwork are excluded. Playgarden adapters, edits and original SVG card are GPL-3.0-only. No upstream music, sound effect, font or third-party game-site dependency is conveyed.

This isolated game additionally ships Three.js r128, MIT, Copyright 2010-2021 Three.js Authors, fixed commit d4aa9e00ea29808534a3e082f602c544e5f2419c. This is separate from the host's existing r180 dependency. Full public license: server-survival-full/LICENSE-three.txt. Official minified and uncompressed builds, hashes and source mapping: vendor/three-r128/. Preferred editable source and build configuration: https://github.com/mrdoob/three.js/tree/d4aa9e00ea29808534a3e082f602c544e5f2419c (src/, package.json, utils/build/rollup.config.js).

The game's static CSS includes Tailwind CSS v3.4.17 MIT preflight and colors, fixed commit 4f9f603e12b51cc53b8a09c7739b8f88c8eb87eb, Copyright (c) Tailwind Labs, Inc. Full public license: server-survival-full/LICENSE-tailwind.txt. Unmodified original sources and generated CSS build script: vendor/tailwind-static/ and scripts/server-survival/generate-utilities.py. No Tailwind CDN/runtime is loaded. Preferred editable source: https://github.com/tailwindlabs/tailwindcss/tree/4f9f603e12b51cc53b8a09c7739b8f88c8eb87eb.

### Server Survival MIT license

MIT License

Copyright (c) 2025 Kostyantyn Pshenychnyy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


### Three.js r128 MIT license

The MIT License

Copyright © 2010-2021 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


### Tailwind CSS v3.4.17 MIT license

MIT License

Copyright (c) Tailwind Labs, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Coil — original endless drawing game

Source: Hakim El Hattab, Coil, Copyright (C) 2011.
Fixed source: https://github.com/leereilly/Coil/tree/ea6fd3afae10a6d8a53b07e82be4211619206ede
Original preferred editable source: vendor/coil-original/upstream/js/coil.js and js/util.js.
Locally adapted runtime: public/coil-original/coil.js and geometry.js.
Reproducible changes: scripts/coil/prepare-adaptation.py and native-adapter-fragment.js.

Original core code, geometry, and procedural drawing: MIT, full text below.
Playgarden changes, Chinese UI, CSS, native input/lifecycle/storage, React wrapper,
targeted E2E, and newly authored public/coil-original-art.svg: GPL-3.0-only.
No license is asserted for upstream background.jpg, texture.png, or favicon.ico:
all three are excluded. No upstream fonts or audio are distributed.
The historical jQuery 1.6.2 file is kept only in the vendor source snapshot,
not loaded or distributed as a runtime dependency. Its complete MIT license is
vendor/coil-original/jquery-MIT-LICENSE.txt; the original file also retains its notice.
Original HTML/CSS remain non-public audit sources; third-party social/font URLs are removed from runtime.

Copyright (C) 2011 Hakim El Hattab, http://hakim.se

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

# Parity / 步步同数 (MIT)

Original work: Abe Fehr, Parity.

Fixed source: https://github.com/abejfehr/parity/tree/730ecbd24d4cd821bd236f2a441f4e5e2b22654f

The native adaptation ports the original continuous-cursor 3×3 arrival-cell +1/-1 rules and equality condition, with all 100 original levels (50 ordinary and 50 black/white) retained. The exact first-party editable sources and full story data are preserved in vendor/parity-original/upstream. No old jQuery/TouchSwipe/RequireJS runtime, generated mixed bundle, binary artwork, Facebook, Google Analytics, or Google Fonts is deployed. The original source snapshot remains unchanged, including historical references; it is not executed.

The typed gameplay core and original level data retain MIT attribution. Playgarden Chinese interface, native input/lifecycle integration, persistence, undo, teaching hints, responsive CSS and new SVG artwork are GPL-3.0-only. These modifications do not change the original puzzle data or core win rule. The two modes count as one game.

Full upstream license follows verbatim:

The MIT License (MIT)

Copyright (c) 2014 Abe Fehr

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Hextris 原作完整无尽六向消除游戏

Hextris，Copyright (C) 2018 Logan Engstrom；作者 Logan Engstrom、Garrett Finucane、Noah Moroze、Michael Yang。原作在 README 明确授权 GNU General Public License version 3 or, at your option, any later version（GPL-3.0-or-later）。本适配不能标记为 MIT。

原作固定 commit：`3f4847dc8fd7dab3d1c87e6324b9159d92fbd396`。
来源：https://github.com/Hextris/hextris/tree/3f4847dc8fd7dab3d1c87e6324b9159d92fbd396

完整许可证：`public/hextris-original/LICENSE.txt`，与隔离原文 `vendor/hextris-original/upstream/LICENSE.md` 字节一致。检索时核对 24 份原文；最终保留 18 份第一方源码以及文件级 SHA256 / Git blob SHA1 在 `vendor/hextris-original/` 中审计。对应修改源码是 `scripts/hextris/native-adapter.js`、可重复的 `prepare-adaptation.py`、公开可读的 `public/hextris-original/hextris.js`、HTML/CSS 和 React 组件。

Playgarden 于 2026 年修改：保留完整六向旋转落块、同色洪泛、计分连击、全部六种波形、渐进难度、无尽结束、程序化 Canvas 图形；原生中文 UI / 键盘 / 触屏输入与隔离生命周期；纯数据校验存档；命名空间化本机前三高分；系统字体与自绘 SVG。修改同样按 GPL-3.0-or-later 发布。与 Playgarden 整体按 GPLv3 组合分发。

移除远程裸 IP 分数上传、hextris.io 动态脚本、Google Analytics、广告、分享/商店营销、导入字体与图片、旧依赖执行和 JSONfn 函数反序列化。运行代码无网络 API，也不加载第三方代码或素材。六份未使用的上游 vendor 依赖从最终源码树和站点运行时排除，只保留原检索 hash、路径与排除记录。这些文件曾在初始 PR 源码快照中出现，合并前已移除；不将第三方依赖误标为第一方 GPL 代码。

卡片 `public/hextris-original-art.svg` 为新绘矢量图形，GPL-3.0-or-later。无引用人物图片、字体文件、音效或外部美术。有限关卡数 0，不以原无尽模式虚构关卡数量。

Complete Hextris GPLv3 license text follows verbatim:

GNU GENERAL PUBLIC LICENSE
==========================

Version 3, 29 June 2007

Copyright &copy; 2007 Free Software Foundation, Inc. &lt;<http://fsf.org/>&gt;

Everyone is permitted to copy and distribute verbatim copies of this license
document, but changing it is not allowed.

## Preamble

The GNU General Public License is a free, copyleft license for software and other
kinds of works.

The licenses for most software and other practical works are designed to take away
your freedom to share and change the works. By contrast, the GNU General Public
License is intended to guarantee your freedom to share and change all versions of a
program--to make sure it remains free software for all its users. We, the Free
Software Foundation, use the GNU General Public License for most of our software; it
applies also to any other work released this way by its authors. You can apply it to
your programs, too.

When we speak of free software, we are referring to freedom, not price. Our General
Public Licenses are designed to make sure that you have the freedom to distribute
copies of free software (and charge for them if you wish), that you receive source
code or can get it if you want it, that you can change the software or use pieces of
it in new free programs, and that you know you can do these things.

To protect your rights, we need to prevent others from denying you these rights or
asking you to surrender the rights. Therefore, you have certain responsibilities if
you distribute copies of the software, or if you modify it: responsibilities to
respect the freedom of others.

For example, if you distribute copies of such a program, whether gratis or for a fee,
you must pass on to the recipients the same freedoms that you received. You must make
sure that they, too, receive or can get the source code. And you must show them these
terms so they know their rights.

Developers that use the GNU GPL protect your rights with two steps: (1) assert
copyright on the software, and (2) offer you this License giving you legal permission
to copy, distribute and/or modify it.

For the developers' and authors' protection, the GPL clearly explains that there is
no warranty for this free software. For both users' and authors' sake, the GPL
requires that modified versions be marked as changed, so that their problems will not
be attributed erroneously to authors of previous versions.

Some devices are designed to deny users access to install or run modified versions of
the software inside them, although the manufacturer can do so. This is fundamentally
incompatible with the aim of protecting users' freedom to change the software. The
systematic pattern of such abuse occurs in the area of products for individuals to
use, which is precisely where it is most unacceptable. Therefore, we have designed
this version of the GPL to prohibit the practice for those products. If such problems
arise substantially in other domains, we stand ready to extend this provision to
those domains in future versions of the GPL, as needed to protect the freedom of
users.

Finally, every program is threatened constantly by software patents. States should
not allow patents to restrict development and use of software on general-purpose
computers, but in those that do, we wish to avoid the special danger that patents
applied to a free program could make it effectively proprietary. To prevent this, the
GPL assures that patents cannot be used to render the program non-free.

The precise terms and conditions for copying, distribution and modification follow.

## TERMS AND CONDITIONS

### 0. Definitions.

&ldquo;This License&rdquo; refers to version 3 of the GNU General Public License.

&ldquo;Copyright&rdquo; also means copyright-like laws that apply to other kinds of
works, such as semiconductor masks.

&ldquo;The Program&rdquo; refers to any copyrightable work licensed under this
License. Each licensee is addressed as &ldquo;you&rdquo;. &ldquo;Licensees&rdquo; and
&ldquo;recipients&rdquo; may be individuals or organizations.

To &ldquo;modify&rdquo; a work means to copy from or adapt all or part of the work in
a fashion requiring copyright permission, other than the making of an exact copy. The
resulting work is called a &ldquo;modified version&rdquo; of the earlier work or a
work &ldquo;based on&rdquo; the earlier work.

A &ldquo;covered work&rdquo; means either the unmodified Program or a work based on
the Program.

To &ldquo;propagate&rdquo; a work means to do anything with it that, without
permission, would make you directly or secondarily liable for infringement under
applicable copyright law, except executing it on a computer or modifying a private
copy. Propagation includes copying, distribution (with or without modification),
making available to the public, and in some countries other activities as well.

To &ldquo;convey&rdquo; a work means any kind of propagation that enables other
parties to make or receive copies. Mere interaction with a user through a computer
network, with no transfer of a copy, is not conveying.

An interactive user interface displays &ldquo;Appropriate Legal Notices&rdquo; to the
extent that it includes a convenient and prominently visible feature that (1)
displays an appropriate copyright notice, and (2) tells the user that there is no
warranty for the work (except to the extent that warranties are provided), that
licensees may convey the work under this License, and how to view a copy of this
License. If the interface presents a list of user commands or options, such as a
menu, a prominent item in the list meets this criterion.

### 1. Source Code.

The &ldquo;source code&rdquo; for a work means the preferred form of the work for
making modifications to it. &ldquo;Object code&rdquo; means any non-source form of a
work.

A &ldquo;Standard Interface&rdquo; means an interface that either is an official
standard defined by a recognized standards body, or, in the case of interfaces
specified for a particular programming language, one that is widely used among
developers working in that language.

The &ldquo;System Libraries&rdquo; of an executable work include anything, other than
the work as a whole, that (a) is included in the normal form of packaging a Major
Component, but which is not part of that Major Component, and (b) serves only to
enable use of the work with that Major Component, or to implement a Standard
Interface for which an implementation is available to the public in source code form.
A &ldquo;Major Component&rdquo;, in this context, means a major essential component
(kernel, window system, and so on) of the specific operating system (if any) on which
the executable work runs, or a compiler used to produce the work, or an object code
interpreter used to run it.

The &ldquo;Corresponding Source&rdquo; for a work in object code form means all the
source code needed to generate, install, and (for an executable work) run the object
code and to modify the work, including scripts to control those activities. However,
it does not include the work's System Libraries, or general-purpose tools or
generally available free programs which are used unmodified in performing those
activities but which are not part of the work. For example, Corresponding Source
includes interface definition files associated with source files for the work, and
the source code for shared libraries and dynamically linked subprograms that the work
is specifically designed to require, such as by intimate data communication or
control flow between those subprograms and other parts of the work.

The Corresponding Source need not include anything that users can regenerate
automatically from other parts of the Corresponding Source.

The Corresponding Source for a work in source code form is that same work.

### 2. Basic Permissions.

All rights granted under this License are granted for the term of copyright on the
Program, and are irrevocable provided the stated conditions are met. This License
explicitly affirms your unlimited permission to run the unmodified Program. The
output from running a covered work is covered by this License only if the output,
given its content, constitutes a covered work. This License acknowledges your rights
of fair use or other equivalent, as provided by copyright law.

You may make, run and propagate covered works that you do not convey, without
conditions so long as your license otherwise remains in force. You may convey covered
works to others for the sole purpose of having them make modifications exclusively
for you, or provide you with facilities for running those works, provided that you
comply with the terms of this License in conveying all material for which you do not
control copyright. Those thus making or running the covered works for you must do so
exclusively on your behalf, under your direction and control, on terms that prohibit
them from making any copies of your copyrighted material outside their relationship
with you.

Conveying under any other circumstances is permitted solely under the conditions
stated below. Sublicensing is not allowed; section 10 makes it unnecessary.

### 3. Protecting Users' Legal Rights From Anti-Circumvention Law.

No covered work shall be deemed part of an effective technological measure under any
applicable law fulfilling obligations under article 11 of the WIPO copyright treaty
adopted on 20 December 1996, or similar laws prohibiting or restricting circumvention
of such measures.

When you convey a covered work, you waive any legal power to forbid circumvention of
technological measures to the extent such circumvention is effected by exercising
rights under this License with respect to the covered work, and you disclaim any
intention to limit operation or modification of the work as a means of enforcing,
against the work's users, your or third parties' legal rights to forbid circumvention
of technological measures.

### 4. Conveying Verbatim Copies.

You may convey verbatim copies of the Program's source code as you receive it, in any
medium, provided that you conspicuously and appropriately publish on each copy an
appropriate copyright notice; keep intact all notices stating that this License and
any non-permissive terms added in accord with section 7 apply to the code; keep
intact all notices of the absence of any warranty; and give all recipients a copy of
this License along with the Program.

You may charge any price or no price for each copy that you convey, and you may offer
support or warranty protection for a fee.

### 5. Conveying Modified Source Versions.

You may convey a work based on the Program, or the modifications to produce it from
the Program, in the form of source code under the terms of section 4, provided that
you also meet all of these conditions:

* **a)** The work must carry prominent notices stating that you modified it, and giving a
relevant date.
* **b)** The work must carry prominent notices stating that it is released under this
License and any conditions added under section 7. This requirement modifies the
requirement in section 4 to &ldquo;keep intact all notices&rdquo;.
* **c)** You must license the entire work, as a whole, under this License to anyone who
comes into possession of a copy. This License will therefore apply, along with any
applicable section 7 additional terms, to the whole of the work, and all its parts,
regardless of how they are packaged. This License gives no permission to license the
work in any other way, but it does not invalidate such permission if you have
separately received it.
* **d)** If the work has interactive user interfaces, each must display Appropriate Legal
Notices; however, if the Program has interactive interfaces that do not display
Appropriate Legal Notices, your work need not make them do so.

A compilation of a covered work with other separate and independent works, which are
not by their nature extensions of the covered work, and which are not combined with
it such as to form a larger program, in or on a volume of a storage or distribution
medium, is called an &ldquo;aggregate&rdquo; if the compilation and its resulting
copyright are not used to limit the access or legal rights of the compilation's users
beyond what the individual works permit. Inclusion of a covered work in an aggregate
does not cause this License to apply to the other parts of the aggregate.

### 6. Conveying Non-Source Forms.

You may convey a covered work in object code form under the terms of sections 4 and
5, provided that you also convey the machine-readable Corresponding Source under the
terms of this License, in one of these ways:

* **a)** Convey the object code in, or embodied in, a physical product (including a
physical distribution medium), accompanied by the Corresponding Source fixed on a
durable physical medium customarily used for software interchange.
* **b)** Convey the object code in, or embodied in, a physical product (including a
physical distribution medium), accompanied by a written offer, valid for at least
three years and valid for as long as you offer spare parts or customer support for
that product model, to give anyone who possesses the object code either (1) a copy of
the Corresponding Source for all the software in the product that is covered by this
License, on a durable physical medium customarily used for software interchange, for
a price no more than your reasonable cost of physically performing this conveying of
source, or (2) access to copy the Corresponding Source from a network server at no
charge.
* **c)** Convey individual copies of the object code with a copy of the written offer to
provide the Corresponding Source. This alternative is allowed only occasionally and
noncommercially, and only if you received the object code with such an offer, in
accord with subsection 6b.
* **d)** Convey the object code by offering access from a designated place (gratis or for
a charge), and offer equivalent access to the Corresponding Source in the same way
through the same place at no further charge. You need not require recipients to copy
the Corresponding Source along with the object code. If the place to copy the object
code is a network server, the Corresponding Source may be on a different server
(operated by you or a third party) that supports equivalent copying facilities,
provided you maintain clear directions next to the object code saying where to find
the Corresponding Source. Regardless of what server hosts the Corresponding Source,
you remain obligated to ensure that it is available for as long as needed to satisfy
these requirements.
* **e)** Convey the object code using peer-to-peer transmission, provided you inform
other peers where the object code and Corresponding Source of the work are being
offered to the general public at no charge under subsection 6d.

A separable portion of the object code, whose source code is excluded from the
Corresponding Source as a System Library, need not be included in conveying the
object code work.

A &ldquo;User Product&rdquo; is either (1) a &ldquo;consumer product&rdquo;, which
means any tangible personal property which is normally used for personal, family, or
household purposes, or (2) anything designed or sold for incorporation into a
dwelling. In determining whether a product is a consumer product, doubtful cases
shall be resolved in favor of coverage. For a particular product received by a
particular user, &ldquo;normally used&rdquo; refers to a typical or common use of
that class of product, regardless of the status of the particular user or of the way
in which the particular user actually uses, or expects or is expected to use, the
product. A product is a consumer product regardless of whether the product has
substantial commercial, industrial or non-consumer uses, unless such uses represent
the only significant mode of use of the product.

&ldquo;Installation Information&rdquo; for a User Product means any methods,
procedures, authorization keys, or other information required to install and execute
modified versions of a covered work in that User Product from a modified version of
its Corresponding Source. The information must suffice to ensure that the continued
functioning of the modified object code is in no case prevented or interfered with
solely because modification has been made.

If you convey an object code work under this section in, or with, or specifically for
use in, a User Product, and the conveying occurs as part of a transaction in which
the right of possession and use of the User Product is transferred to the recipient
in perpetuity or for a fixed term (regardless of how the transaction is
characterized), the Corresponding Source conveyed under this section must be
accompanied by the Installation Information. But this requirement does not apply if
neither you nor any third party retains the ability to install modified object code
on the User Product (for example, the work has been installed in ROM).

The requirement to provide Installation Information does not include a requirement to
continue to provide support service, warranty, or updates for a work that has been
modified or installed by the recipient, or for the User Product in which it has been
modified or installed. Access to a network may be denied when the modification itself
materially and adversely affects the operation of the network or violates the rules
and protocols for communication across the network.

Corresponding Source conveyed, and Installation Information provided, in accord with
this section must be in a format that is publicly documented (and with an
implementation available to the public in source code form), and must require no
special password or key for unpacking, reading or copying.

### 7. Additional Terms.

&ldquo;Additional permissions&rdquo; are terms that supplement the terms of this
License by making exceptions from one or more of its conditions. Additional
permissions that are applicable to the entire Program shall be treated as though they
were included in this License, to the extent that they are valid under applicable
law. If additional permissions apply only to part of the Program, that part may be
used separately under those permissions, but the entire Program remains governed by
this License without regard to the additional permissions.

When you convey a copy of a covered work, you may at your option remove any
additional permissions from that copy, or from any part of it. (Additional
permissions may be written to require their own removal in certain cases when you
modify the work.) You may place additional permissions on material, added by you to a
covered work, for which you have or can give appropriate copyright permission.

Notwithstanding any other provision of this License, for material you add to a
covered work, you may (if authorized by the copyright holders of that material)
supplement the terms of this License with terms:

* **a)** Disclaiming warranty or limiting liability differently from the terms of
sections 15 and 16 of this License; or
* **b)** Requiring preservation of specified reasonable legal notices or author
attributions in that material or in the Appropriate Legal Notices displayed by works
containing it; or
* **c)** Prohibiting misrepresentation of the origin of that material, or requiring that
modified versions of such material be marked in reasonable ways as different from the
original version; or
* **d)** Limiting the use for publicity purposes of names of licensors or authors of the
material; or
* **e)** Declining to grant rights under trademark law for use of some trade names,
trademarks, or service marks; or
* **f)** Requiring indemnification of licensors and authors of that material by anyone
who conveys the material (or modified versions of it) with contractual assumptions of
liability to the recipient, for any liability that these contractual assumptions
directly impose on those licensors and authors.

All other non-permissive additional terms are considered &ldquo;further
restrictions&rdquo; within the meaning of section 10. If the Program as you received
it, or any part of it, contains a notice stating that it is governed by this License
along with a term that is a further restriction, you may remove that term. If a
license document contains a further restriction but permits relicensing or conveying
under this License, you may add to a covered work material governed by the terms of
that license document, provided that the further restriction does not survive such
relicensing or conveying.

If you add terms to a covered work in accord with this section, you must place, in
the relevant source files, a statement of the additional terms that apply to those
files, or a notice indicating where to find the applicable terms.

Additional terms, permissive or non-permissive, may be stated in the form of a
separately written license, or stated as exceptions; the above requirements apply
either way.

### 8. Termination.

You may not propagate or modify a covered work except as expressly provided under
this License. Any attempt otherwise to propagate or modify it is void, and will
automatically terminate your rights under this License (including any patent licenses
granted under the third paragraph of section 11).

However, if you cease all violation of this License, then your license from a
particular copyright holder is reinstated (a) provisionally, unless and until the
copyright holder explicitly and finally terminates your license, and (b) permanently,
if the copyright holder fails to notify you of the violation by some reasonable means
prior to 60 days after the cessation.

Moreover, your license from a particular copyright holder is reinstated permanently
if the copyright holder notifies you of the violation by some reasonable means, this
is the first time you have received notice of violation of this License (for any
work) from that copyright holder, and you cure the violation prior to 30 days after
your receipt of the notice.

Termination of your rights under this section does not terminate the licenses of
parties who have received copies or rights from you under this License. If your
rights have been terminated and not permanently reinstated, you do not qualify to
receive new licenses for the same material under section 10.

### 9. Acceptance Not Required for Having Copies.

You are not required to accept this License in order to receive or run a copy of the
Program. Ancillary propagation of a covered work occurring solely as a consequence of
using peer-to-peer transmission to receive a copy likewise does not require
acceptance. However, nothing other than this License grants you permission to
propagate or modify any covered work. These actions infringe copyright if you do not
accept this License. Therefore, by modifying or propagating a covered work, you
indicate your acceptance of this License to do so.

### 10. Automatic Licensing of Downstream Recipients.

Each time you convey a covered work, the recipient automatically receives a license
from the original licensors, to run, modify and propagate that work, subject to this
License. You are not responsible for enforcing compliance by third parties with this
License.

An &ldquo;entity transaction&rdquo; is a transaction transferring control of an
organization, or substantially all assets of one, or subdividing an organization, or
merging organizations. If propagation of a covered work results from an entity
transaction, each party to that transaction who receives a copy of the work also
receives whatever licenses to the work the party's predecessor in interest had or
could give under the previous paragraph, plus a right to possession of the
Corresponding Source of the work from the predecessor in interest, if the predecessor
has it or can get it with reasonable efforts.

You may not impose any further restrictions on the exercise of the rights granted or
affirmed under this License. For example, you may not impose a license fee, royalty,
or other charge for exercise of rights granted under this License, and you may not
initiate litigation (including a cross-claim or counterclaim in a lawsuit) alleging
that any patent claim is infringed by making, using, selling, offering for sale, or
importing the Program or any portion of it.

### 11. Patents.

A &ldquo;contributor&rdquo; is a copyright holder who authorizes use under this
License of the Program or a work on which the Program is based. The work thus
licensed is called the contributor's &ldquo;contributor version&rdquo;.

A contributor's &ldquo;essential patent claims&rdquo; are all patent claims owned or
controlled by the contributor, whether already acquired or hereafter acquired, that
would be infringed by some manner, permitted by this License, of making, using, or
selling its contributor version, but do not include claims that would be infringed
only as a consequence of further modification of the contributor version. For
purposes of this definition, &ldquo;control&rdquo; includes the right to grant patent
sublicenses in a manner consistent with the requirements of this License.

Each contributor grants you a non-exclusive, worldwide, royalty-free patent license
under the contributor's essential patent claims, to make, use, sell, offer for sale,
import and otherwise run, modify and propagate the contents of its contributor
version.

In the following three paragraphs, a &ldquo;patent license&rdquo; is any express
agreement or commitment, however denominated, not to enforce a patent (such as an
express permission to practice a patent or covenant not to sue for patent
infringement). To &ldquo;grant&rdquo; such a patent license to a party means to make
such an agreement or commitment not to enforce a patent against the party.

If you convey a covered work, knowingly relying on a patent license, and the
Corresponding Source of the work is not available for anyone to copy, free of charge
and under the terms of this License, through a publicly available network server or
other readily accessible means, then you must either (1) cause the Corresponding
Source to be so available, or (2) arrange to deprive yourself of the benefit of the
patent license for this particular work, or (3) arrange, in a manner consistent with
the requirements of this License, to extend the patent license to downstream
recipients. &ldquo;Knowingly relying&rdquo; means you have actual knowledge that, but
for the patent license, your conveying the covered work in a country, or your
recipient's use of the covered work in a country, would infringe one or more
identifiable patents in that country that you have reason to believe are valid.

If, pursuant to or in connection with a single transaction or arrangement, you
convey, or propagate by procuring conveyance of, a covered work, and grant a patent
license to some of the parties receiving the covered work authorizing them to use,
propagate, modify or convey a specific copy of the covered work, then the patent
license you grant is automatically extended to all recipients of the covered work and
works based on it.

A patent license is &ldquo;discriminatory&rdquo; if it does not include within the
scope of its coverage, prohibits the exercise of, or is conditioned on the
non-exercise of one or more of the rights that are specifically granted under this
License. You may not convey a covered work if you are a party to an arrangement with
a third party that is in the business of distributing software, under which you make
payment to the third party based on the extent of your activity of conveying the
work, and under which the third party grants, to any of the parties who would receive
the covered work from you, a discriminatory patent license (a) in connection with
copies of the covered work conveyed by you (or copies made from those copies), or (b)
primarily for and in connection with specific products or compilations that contain
the covered work, unless you entered into that arrangement, or that patent license
was granted, prior to 28 March 2007.

Nothing in this License shall be construed as excluding or limiting any implied
license or other defenses to infringement that may otherwise be available to you
under applicable patent law.

### 12. No Surrender of Others' Freedom.

If conditions are imposed on you (whether by court order, agreement or otherwise)
that contradict the conditions of this License, they do not excuse you from the
conditions of this License. If you cannot convey a covered work so as to satisfy
simultaneously your obligations under this License and any other pertinent
obligations, then as a consequence you may not convey it at all. For example, if you
agree to terms that obligate you to collect a royalty for further conveying from
those to whom you convey the Program, the only way you could satisfy both those terms
and this License would be to refrain entirely from conveying the Program.

### 13. Use with the GNU Affero General Public License.

Notwithstanding any other provision of this License, you have permission to link or
combine any covered work with a work licensed under version 3 of the GNU Affero
General Public License into a single combined work, and to convey the resulting work.
The terms of this License will continue to apply to the part which is the covered
work, but the special requirements of the GNU Affero General Public License, section
13, concerning interaction through a network will apply to the combination as such.

### 14. Revised Versions of this License.

The Free Software Foundation may publish revised and/or new versions of the GNU
General Public License from time to time. Such new versions will be similar in spirit
to the present version, but may differ in detail to address new problems or concerns.

Each version is given a distinguishing version number. If the Program specifies that
a certain numbered version of the GNU General Public License &ldquo;or any later
version&rdquo; applies to it, you have the option of following the terms and
conditions either of that numbered version or of any later version published by the
Free Software Foundation. If the Program does not specify a version number of the GNU
General Public License, you may choose any version ever published by the Free
Software Foundation.

If the Program specifies that a proxy can decide which future versions of the GNU
General Public License can be used, that proxy's public statement of acceptance of a
version permanently authorizes you to choose that version for the Program.

Later license versions may give you additional or different permissions. However, no
additional obligations are imposed on any author or copyright holder as a result of
your choosing to follow a later version.

### 15. Disclaimer of Warranty.

THERE IS NO WARRANTY FOR THE PROGRAM, TO THE EXTENT PERMITTED BY APPLICABLE LAW.
EXCEPT WHEN OTHERWISE STATED IN WRITING THE COPYRIGHT HOLDERS AND/OR OTHER PARTIES
PROVIDE THE PROGRAM &ldquo;AS IS&rdquo; WITHOUT WARRANTY OF ANY KIND, EITHER
EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE. THE ENTIRE RISK AS TO THE
QUALITY AND PERFORMANCE OF THE PROGRAM IS WITH YOU. SHOULD THE PROGRAM PROVE
DEFECTIVE, YOU ASSUME THE COST OF ALL NECESSARY SERVICING, REPAIR OR CORRECTION.

### 16. Limitation of Liability.

IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING WILL ANY
COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MODIFIES AND/OR CONVEYS THE PROGRAM AS
PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY GENERAL, SPECIAL,
INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE USE OR INABILITY TO USE THE
PROGRAM (INCLUDING BUT NOT LIMITED TO LOSS OF DATA OR DATA BEING RENDERED INACCURATE
OR LOSSES SUSTAINED BY YOU OR THIRD PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE
WITH ANY OTHER PROGRAMS), EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE
POSSIBILITY OF SUCH DAMAGES.

### 17. Interpretation of Sections 15 and 16.

If the disclaimer of warranty and limitation of liability provided above cannot be
given local legal effect according to their terms, reviewing courts shall apply local
law that most closely approximates an absolute waiver of all civil liability in
connection with the Program, unless a warranty or assumption of liability accompanies
a copy of the Program in return for a fee.

END OF TERMS AND CONDITIONS

## How to Apply These Terms to Your New Programs

If you develop a new program, and you want it to be of the greatest possible use to
the public, the best way to achieve this is to make it free software which everyone
can redistribute and change under these terms.

To do so, attach the following notices to the program. It is safest to attach them
to the start of each source file to most effectively state the exclusion of warranty;
and each file should have at least the &ldquo;copyright&rdquo; line and a pointer to
where the full notice is found.

    <one line to give the program's name and a brief idea of what it does.>
    Copyright (C) <year>  <name of author>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.

Also add information on how to contact you by electronic and paper mail.

If the program does terminal interaction, make it output a short notice like this
when it starts in an interactive mode:

    <program>  Copyright (C) <year>  <name of author>
    This program comes with ABSOLUTELY NO WARRANTY; for details type 'show w'.
    This is free software, and you are welcome to redistribute it
    under certain conditions; type 'show c' for details.

The hypothetical commands 'show w' and 'show c' should show the appropriate parts of
the General Public License. Of course, your program's commands might be different;
for a GUI interface, you would use an &ldquo;about box&rdquo;.

You should also get your employer (if you work as a programmer) or school, if any, to
sign a &ldquo;copyright disclaimer&rdquo; for the program, if necessary. For more
information on this, and how to apply and follow the GNU GPL, see
&lt;<http://www.gnu.org/licenses/>&gt;.

The GNU General Public License does not permit incorporating your program into
proprietary programs. If your program is a subroutine library, you may consider it
more useful to permit linking proprietary applications with the library. If this is
what you want to do, use the GNU Lesser General Public License instead of this
License. But first, please read
&lt;<http://www.gnu.org/philosophy/why-not-lgpl.html>&gt;.

## CAST N / BAMBOO / PARKING and shared original libraries

These are three independent complete endless games by ABA Games (2021), copied byte-for-byte from crisp-game-lib-games commit cfb39d2f988feb5918eb83697145b5a35adabf58. Each contributes zero finite levels.

Shared runtime: crisp-game-lib 1.0.2 (ABA Games 2019), sounds-some-sounds 2.0.0 (ABA Games 2022), ABA Games’ modified jsfx (Egon Elbre 2017), and embedded mml-iterator (Nao Yonamine). Their MIT texts, actual copyright records, and original jsfx modification notice are in public/crisp-original/LICENSES.txt. Preferred original sources, immutable URLs, version provenance and limits are listed in docs/crisp-runtime-source-addendum.json, docs/crisp-mml-source-addendum.json and vendor/crisp-original/source-manifest.json.

Playgarden Chinese shell, input/audio/lifecycle modifications, source transformation scripts and new vector cards are GPL-3.0-only. All original notices are retained. Original pixels and synthesized sound are preserved; no external art, fonts, samples, CDN, trackers or network services are used.

The audio adapter statically expands seven original fixed jsfx waveforms without runtime evaluation and supplies a single controlled AudioContext to both jsfx sample-rate selection and sounds-some-sounds. The engine adapter adds real pause, input release, restart and teardown. These adaptations do not alter original game rules.

Original games
============================================================
MIT License

Copyright (c) 2021 ABA Games

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


crisp-game-lib
============================================================
MIT License

Copyright (c) 2019 ABA Games

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


sounds-some-sounds
============================================================
MIT License

Copyright (c) 2022 ABA Games

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


jsfx
============================================================
The MIT License (MIT)

Copyright (c) 2017 Egon Elbre

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.



Modified jsfx attribution, verbatim from original source:
// original ver.: https://github.com/loov/jsfx
// The following variables and functions have been added by @abagames.
//  - export var jsfx
//  - Live._generate
//  - Prest. Synth Tone Click
//  - setRandomFunc
//  - webkitAudioContext

# Third-party notices for the selected three games

Keep the original notices in upstream/games/LICENSE.txt (ABA Games 2021), upstream/engine/LICENSE.txt (ABA Games 2019), upstream/audio/LICENSE.txt (ABA Games 2022), and third-party/jsfx/LICENSE-MIT (Egon Elbre 2017). Keep the modification attribution at the top of upstream/audio/lib/jsfx/index.js.

## mml-iterator 1.1.0

Source: https://github.com/mohayonao/mml-iterator/tree/7e76ab2734521eeb59a7ac4f94c2634502be1475

The pinned upstream package.json identifies the author as Nao Yonamine and the license as MIT; its README repeats MIT and links the author's MIT-license page. This pinned source tree does not include a standalone LICENSE file. The original declarations are preserved in third-party/mml-iterator/.

The license site's official hosting source was verified at https://github.com/remy/mit-license/tree/73ebb8ca1e2280883e92498e18fcdb1c633c226c . Its users/mohayonao.json explicitly identifies Nao Yonamine as the copyright holder; licenses/MIT.ejs supplies the complete MIT terms. Both are archived in third-party/mml-license-site/. The live subdomain was not accessible through the page retrieval tool, so the official template and holder record were read instead.

The following is the MIT permission text from that official template, formatted as plain text with its confirmed copyright holder. It is not represented as a standalone license file retrieved from mml-iterator, and no copyright year has been invented.

Copyright (c) Nao Yonamine

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Complete static comparison establishes exact mml-iterator 1.1.0 preferred editable-source correspondence for the shipped embedded parser, independently of the original ^1.1.0 dependency declaration. All module bodies, imports/exports and generated class scaffolding are accounted for in docs/crisp-mml-correspondence.json. Historical npm installation resolution remains unclaimed; runtime bytes and MIT notices are unchanged.


# PIZZA ARROW / RPS / SWINGBY notices addendum

Three complete original games by ABA Games (2021), MIT.
Fixed original source commit: `cfb39d2f988feb5918eb83697145b5a35adabf58`.

- PIZZA ARROW (披萨神箭): https://github.com/abagames/crisp-game-lib-games/blob/cfb39d2f988feb5918eb83697145b5a35adabf58/docs/pizzaarrow/main.js
- RPS (猜拳四轨): https://github.com/abagames/crisp-game-lib-games/blob/cfb39d2f988feb5918eb83697145b5a35adabf58/docs/rps/main.js
- SWINGBY (引力远航): https://github.com/abagames/crisp-game-lib-games/blob/cfb39d2f988feb5918eb83697145b5a35adabf58/docs/swingby/main.js

The public scripts are byte-identical to the preferred editable sources under `vendor/crisp-original/upstream/games/docs/`. Full original programmatic art, pixel glyphs, endless generation, scoring, failure and replay are retained. The three card SVGs are newly authored Playgarden illustrations, not gameplay screenshots. Playgarden Chinese interface, observer instrumentation, illustrations and E2E use GPL-3.0-only.

The existing shared crisp-game-lib 1.0.2, sounds-some-sounds 2.0.0, modified jsfx and mml-iterator runtime/source/license records remain unchanged and required. This addendum does not replace their complete notices or corresponding sources in the first batch. No additional external art, font or sampled audio is introduced. A tiny shared guard change allows the original Canvas2D dark theme alongside simple, without allowing Pixi or optional network helpers.

## Complete original-game MIT notice

MIT License

Copyright (c) 2021 ABA Games

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.



## Cube Composer / 方块函数工坊（完整 25 原关卡）

Original work: Cube Composer by David Peter (sharkdp), Copyright (c) 2015–2016 David Peter.

- Source: https://github.com/sharkdp/cube-composer/tree/a891ffe5de79b072819da04718820d0452b9a201
- Fixed commit: `a891ffe5de79b072819da04718820d0452b9a201`
- License: MIT. Full unmodified notice: `public/cube-composer-LICENSE.txt`, also preserved in `vendor/cube-composer-original/upstream/LICENSE`.
- Adapted scope: all 6 chapters / 25 original puzzles, exact initial and target ordered cube arrays, chapter function sets, map/filter/list-pattern/stable-partition/three-bit arithmetic rules, one-use-per-function composition, intermediate states, and exact structural win comparison.
- Preferred original sources: `vendor/cube-composer-original/upstream/src/Transformer.purs`, `src/Levels/Chapter0.purs` through `Chapter5.purs`, `src/Main.purs`, `src/Types.purs`, and `src/Levels.purs`. All 46 retained original text files are byte/hash/Git-blob verified.
- Runtime adaptation: `src/vendor/cubeComposerCore.ts` retains MIT attribution; exact original data is in `src/games/cubeComposerLevelsData.json`. Playgarden's Chinese React interface, native controls, local save/undo, accessibility text, scripts and new `public/cube-composer-art.svg` are GPL-3.0-only.
- Upstream source and old dependency/build manifests are retained as evidence, not executed or bundled. No legacy PureScript/Bower/Gulp runtime or third-party libraries, analytics, remote fonts, social widgets or iframes are loaded.
- Data equality/source checks: `scripts/cube-composer/extract-levels.py --check` and `scripts/cube-composer/verify-sources.py`. Source/data preservation is not a claim that gameplay or deployment testing has run.



## A Dark Room — full 2020 campaign

A Dark Room (2020-08-16), Michael Townsend and contributors. Full original campaign.
First-party original and modified game files: MPL-2.0. Original notices retained.
These portions are additionally available under GPL-3.0-only under MPL section 3.3 when combined with Playgarden.
Source and modifications: https://github.com/zyuanming/playgarden/tree/main/public/adr-original
Original reference: https://github.com/doublespeakgames/adarkroom/tree/d6d1c1b9875bb4764cdb950e8cf65ba51847f0e9

Mozilla Public License Version 2.0
==================================

1. Definitions
--------------

1.1. "Contributor"
    means each individual or legal entity that creates, contributes to
    the creation of, or owns Covered Software.

1.2. "Contributor Version"
    means the combination of the Contributions of others (if any) used
    by a Contributor and that particular Contributor's Contribution.

1.3. "Contribution"
    means Covered Software of a particular Contributor.

1.4. "Covered Software"
    means Source Code Form to which the initial Contributor has attached
    the notice in Exhibit A, the Executable Form of such Source Code
    Form, and Modifications of such Source Code Form, in each case
    including portions thereof.

1.5. "Incompatible With Secondary Licenses"
    means

    (a) that the initial Contributor has attached the notice described
        in Exhibit B to the Covered Software; or

    (b) that the Covered Software was made available under the terms of
        version 1.1 or earlier of the License, but not also under the
        terms of a Secondary License.

1.6. "Executable Form"
    means any form of the work other than Source Code Form.

1.7. "Larger Work"
    means a work that combines Covered Software with other material, in
    a separate file or files, that is not Covered Software.

1.8. "License"
    means this document.

1.9. "Licensable"
    means having the right to grant, to the maximum extent possible,
    whether at the time of the initial grant or subsequently, any and
    all of the rights conveyed by this License.

1.10. "Modifications"
    means any of the following:

    (a) any file in Source Code Form that results from an addition to,
        deletion from, or modification of the contents of Covered
        Software; or

    (b) any new file in Source Code Form that contains any Covered
        Software.

1.11. "Patent Claims" of a Contributor
    means any patent claim(s), including without limitation, method,
    process, and apparatus claims, in any patent Licensable by such
    Contributor that would be infringed, but for the grant of the
    License, by the making, using, selling, offering for sale, having
    made, import, or transfer of either its Contributions or its
    Contributor Version.

1.12. "Secondary License"
    means either the GNU General Public License, Version 2.0, the GNU
    Lesser General Public License, Version 2.1, the GNU Affero General
    Public License, Version 3.0, or any later versions of those
    licenses.

1.13. "Source Code Form"
    means the form of the work preferred for making modifications.

1.14. "You" (or "Your")
    means an individual or a legal entity exercising rights under this
    License. For legal entities, "You" includes any entity that
    controls, is controlled by, or is under common control with You. For
    purposes of this definition, "control" means (a) the power, direct
    or indirect, to cause the direction or management of such entity,
    whether by contract or otherwise, or (b) ownership of more than
    fifty percent (50%) of the outstanding shares or beneficial
    ownership of such entity.

2. License Grants and Conditions
--------------------------------

2.1. Grants

Each Contributor hereby grants You a world-wide, royalty-free,
non-exclusive license:

(a) under intellectual property rights (other than patent or trademark)
    Licensable by such Contributor to use, reproduce, make available,
    modify, display, perform, distribute, and otherwise exploit its
    Contributions, either on an unmodified basis, with Modifications, or
    as part of a Larger Work; and

(b) under Patent Claims of such Contributor to make, use, sell, offer
    for sale, have made, import, and otherwise transfer either its
    Contributions or its Contributor Version.

2.2. Effective Date

The licenses granted in Section 2.1 with respect to any Contribution
become effective for each Contribution on the date the Contributor first
distributes such Contribution.

2.3. Limitations on Grant Scope

The licenses granted in this Section 2 are the only rights granted under
this License. No additional rights or licenses will be implied from the
distribution or licensing of Covered Software under this License.
Notwithstanding Section 2.1(b) above, no patent license is granted by a
Contributor:

(a) for any code that a Contributor has removed from Covered Software;
    or

(b) for infringements caused by: (i) Your and any other third party's
    modifications of Covered Software, or (ii) the combination of its
    Contributions with other software (except as part of its Contributor
    Version); or

(c) under Patent Claims infringed by Covered Software in the absence of
    its Contributions.

This License does not grant any rights in the trademarks, service marks,
or logos of any Contributor (except as may be necessary to comply with
the notice requirements in Section 3.4).

2.4. Subsequent Licenses

No Contributor makes additional grants as a result of Your choice to
distribute the Covered Software under a subsequent version of this
License (see Section 10.2) or under the terms of a Secondary License (if
permitted under the terms of Section 3.3).

2.5. Representation

Each Contributor represents that the Contributor believes its
Contributions are its original creation(s) or it has sufficient rights
to grant the rights to its Contributions conveyed by this License.

2.6. Fair Use

This License is not intended to limit any rights You have under
applicable copyright doctrines of fair use, fair dealing, or other
equivalents.

2.7. Conditions

Sections 3.1, 3.2, 3.3, and 3.4 are conditions of the licenses granted
in Section 2.1.

3. Responsibilities
-------------------

3.1. Distribution of Source Form

All distribution of Covered Software in Source Code Form, including any
Modifications that You create or to which You contribute, must be under
the terms of this License. You must inform recipients that the Source
Code Form of the Covered Software is governed by the terms of this
License, and how they can obtain a copy of this License. You may not
attempt to alter or restrict the recipients' rights in the Source Code
Form.

3.2. Distribution of Executable Form

If You distribute Covered Software in Executable Form then:

(a) such Covered Software must also be made available in Source Code
    Form, as described in Section 3.1, and You must inform recipients of
    the Executable Form how they can obtain a copy of such Source Code
    Form by reasonable means in a timely manner, at a charge no more
    than the cost of distribution to the recipient; and

(b) You may distribute such Executable Form under the terms of this
    License, or sublicense it under different terms, provided that the
    license for the Executable Form does not attempt to limit or alter
    the recipients' rights in the Source Code Form under this License.

3.3. Distribution of a Larger Work

You may create and distribute a Larger Work under terms of Your choice,
provided that You also comply with the requirements of this License for
the Covered Software. If the Larger Work is a combination of Covered
Software with a work governed by one or more Secondary Licenses, and the
Covered Software is not Incompatible With Secondary Licenses, this
License permits You to additionally distribute such Covered Software
under the terms of such Secondary License(s), so that the recipient of
the Larger Work may, at their option, further distribute the Covered
Software under the terms of either this License or such Secondary
License(s).

3.4. Notices

You may not remove or alter the substance of any license notices
(including copyright notices, patent notices, disclaimers of warranty,
or limitations of liability) contained within the Source Code Form of
the Covered Software, except that You may alter any license notices to
the extent required to remedy known factual inaccuracies.

3.5. Application of Additional Terms

You may choose to offer, and to charge a fee for, warranty, support,
indemnity or liability obligations to one or more recipients of Covered
Software. However, You may do so only on Your own behalf, and not on
behalf of any Contributor. You must make it absolutely clear that any
such warranty, support, indemnity, or liability obligation is offered by
You alone, and You hereby agree to indemnify every Contributor for any
liability incurred by such Contributor as a result of warranty, support,
indemnity or liability terms You offer. You may include additional
disclaimers of warranty and limitations of liability specific to any
jurisdiction.

4. Inability to Comply Due to Statute or Regulation
---------------------------------------------------

If it is impossible for You to comply with any of the terms of this
License with respect to some or all of the Covered Software due to
statute, judicial order, or regulation then You must: (a) comply with
the terms of this License to the maximum extent possible; and (b)
describe the limitations and the code they affect. Such description must
be placed in a text file included with all distributions of the Covered
Software under this License. Except to the extent prohibited by statute
or regulation, such description must be sufficiently detailed for a
recipient of ordinary skill to be able to understand it.

5. Termination
--------------

5.1. The rights granted under this License will terminate automatically
if You fail to comply with any of its terms. However, if You become
compliant, then the rights granted under this License from a particular
Contributor are reinstated (a) provisionally, unless and until such
Contributor explicitly and finally terminates Your grants, and (b) on an
ongoing basis, if such Contributor fails to notify You of the
non-compliance by some reasonable means prior to 60 days after You have
come back into compliance. Moreover, Your grants from a particular
Contributor are reinstated on an ongoing basis if such Contributor
notifies You of the non-compliance by some reasonable means, this is the
first time You have received notice of non-compliance with this License
from such Contributor, and You become compliant prior to 30 days after
Your receipt of the notice.

5.2. If You initiate litigation against any entity by asserting a patent
infringement claim (excluding declaratory judgment actions,
counter-claims, and cross-claims) alleging that a Contributor Version
directly or indirectly infringes any patent, then the rights granted to
You by any and all Contributors for the Covered Software under Section
2.1 of this License shall terminate.

5.3. In the event of termination under Sections 5.1 or 5.2 above, all
end user license agreements (excluding distributors and resellers) which
have been validly granted by You or Your distributors under this License
prior to termination shall survive termination.


```
************************************************************************
*                                                                      *
*  6. Disclaimer of Warranty                                           *
*  -------------------------                                           *
*                                                                      *
*  Covered Software is provided under this License on an "as is"       *
*  basis, without warranty of any kind, either expressed, implied, or  *
*  statutory, including, without limitation, warranties that the       *
*  Covered Software is free of defects, merchantable, fit for a        *
*  particular purpose or non-infringing. The entire risk as to the     *
*  quality and performance of the Covered Software is with You.        *
*  Should any Covered Software prove defective in any respect, You     *
*  (not any Contributor) assume the cost of any necessary servicing,   *
*  repair, or correction. This disclaimer of warranty constitutes an   *
*  essential part of this License. No use of any Covered Software is   *
*  authorized under this License except under this disclaimer.         *
*                                                                      *
************************************************************************

************************************************************************
*                                                                      *
*  7. Limitation of Liability                                          *
*  --------------------------                                          *
*                                                                      *
*  Under no circumstances and under no legal theory, whether tort      *
*  (including negligence), contract, or otherwise, shall any           *
*  Contributor, or anyone who distributes Covered Software as          *
*  permitted above, be liable to You for any direct, indirect,         *
*  special, incidental, or consequential damages of any character      *
*  including, without limitation, damages for lost profits, loss of    *
*  goodwill, work stoppage, computer failure or malfunction, or any    *
*  and all other commercial damages or losses, even if such party      *
*  shall have been informed of the possibility of such damages. This   *
*  limitation of liability shall not apply to liability for death or   *
*  personal injury resulting from such party's negligence to the       *
*  extent applicable law prohibits such limitation. Some               *
*  jurisdictions do not allow the exclusion or limitation of           *
*  incidental or consequential damages, so this exclusion and          *
*  limitation may not apply to You.                                    *
*                                                                      *
************************************************************************
```

8. Litigation
-------------

Any litigation relating to this License may be brought only in the
courts of a jurisdiction where the defendant maintains its principal
place of business and such litigation shall be governed by laws of that
jurisdiction, without reference to its conflict-of-law provisions.
Nothing in this Section shall prevent a party's ability to bring
cross-claims or counter-claims.

9. Miscellaneous
----------------

This License represents the complete agreement concerning the subject
matter hereof. If any provision of this License is held to be
unenforceable, such provision shall be reformed only to the extent
necessary to make it enforceable. Any law or regulation which provides
that the language of a contract shall be construed against the drafter
shall not be used to construe this License against a Contributor.

10. Versions of the License
---------------------------

10.1. New Versions

Mozilla Foundation is the license steward. Except as provided in Section
10.3, no one other than the license steward has the right to modify or
publish new versions of this License. Each version will be given a
distinguishing version number.

10.2. Effect of New Versions

You may distribute the Covered Software under the terms of the version
of the License under which You originally received the Covered Software,
or under the terms of any subsequent version published by the license
steward.

10.3. Modified Versions

If you create software not governed by this License, and you want to
create a new license for such software, you may create and use a
modified version of this License if you rename the license and remove
any references to the name of the license steward (except to note that
such modified license differs from this License).

10.4. Distributing Source Code Form that is Incompatible With Secondary
Licenses

If You choose to distribute Source Code Form that is Incompatible With
Secondary Licenses under the terms of this version of the License, the
notice described in Exhibit B of this License must be attached.

Exhibit A - Source Code Form License Notice
-------------------------------------------

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

If it is not possible or desirable to put the notice in a particular
file, then You may include the notice in a location (such as a LICENSE
file in a relevant directory) where a recipient would be likely to look
for such a notice.

You may add additional accurate notices of copyright ownership.

Exhibit B - "Incompatible With Secondary Licenses" Notice
---------------------------------------------------------

  This Source Code Form is "Incompatible With Secondary Licenses", as
  defined by the Mozilla Public License, v. 2.0.


jQuery 3.7.1, OpenJS Foundation and contributors (MIT)
Copyright OpenJS Foundation and other contributors, https://openjsf.org/

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


jQuery Color 2.1.2 (MIT)
Copyright 2013 jQuery Foundation and other contributors,
http://jquery.com

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Hexa Battle — complete original rules

Fixed source: https://github.com/itajaja/hb/tree/fe97718def25736a4000e93efca6894530ba0c86

Original engine, sixteen unit types, thirteen concrete action families, original AI and procedural depth/reward/recruitment loop: Copyright (c) 2017 Giacomo Tagliabue, MIT. Full audited source snapshots and Git blob hashes are in vendor/hexa-battle-original. Playgarden strict typing, scoped storage/lifecycle, Chinese React interface and independently drawn symbols are GPL-3.0-only. Corrects resistance underflow so armor cannot turn positive damage into healing. No old UI dependencies, external requests, or original game-icons.net assets are shipped. No finite level collection is invented.

MIT License

Copyright (c) 2017 Giacomo Tagliabue

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Hexahedral / 踏格方阵（原30关完整规则）

Source: https://github.com/mminer/hexahedral/tree/a2641001e13afe15ca8488be7d739203471fee77

Original layouts, starting positions, move budgets and landing-toggle rules are preserved. The modern React interface, validated isolated saves and original vector artwork are Playgarden GPL-3.0-only. No original third-party audio or legacy dependencies are shipped. Audited first-party source snapshots are in vendor/hexahedral-original/upstream.

MIT License

Copyright (c) 2018 Matthew Miner

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## HTML5-Asteroids / 小行星航场（完整原作无尽规则）

Source: https://github.com/dmcinnes/HTML5-Asteroids/tree/930301cbda83ed3b120f64b801d937d077ee2da0

Complete original first-party inertia/torus/fragmentation/UFO/three-life/wave rules are adapted in TypeScript. Playgarden input, lifecycle, Chinese UI and original SVG are GPL-3.0-only. Third-party font, audio, typeface renderer, animation shim and legacy jQuery are excluded. The explicitly extracted first-party reference and hash map are in vendor/asteroids-original.

Copyright (c) 2010 Doug McInnes
 
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
 
The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.
 
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,       
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE    
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER         
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,  
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN      
THE SOFTWARE.

## Beatrix / 鼓点迷径（完整原作12关）

Source: https://github.com/cxong/Beatrix/tree/059b74a3e9d9ec2bffee0a72ba8a53be107fe8b3

Original puzzle layouts, rhythm targets and complete pulse/drum rules are retained. Playgarden TypeScript, Chinese React UI, input/lifecycle/storage, original oscillator/noise percussion and SVG are GPL-3.0-only. No upstream SampleSwap recordings, other audio, image, font or Phaser bytes are redistributed. Exact first-party source snapshots are in vendor/beatrix-original/upstream.

The MIT License (MIT)

Copyright (c) 2014 Cong

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Drunken Viking / 维京倒行记（完整原作7日）

Source: https://github.com/cxong/DrunkenViking/tree/356d8e19f27060e3330de73fa1e0c68accfc5c79

All seven original20x15 maps, original direction-based replay, restoration obstacles, pickup/outfit semantics and permissive exit scores are preserved. New TypeScript, Chinese translation, React/input/scoped saves and SVG are GPL-3.0-only. Every original image, recording, font and Phaser file is excluded. Exact original first-party text snapshots and preferred editable TMX maps are retained in vendor/viking-original/upstream.

The MIT License (MIT)

Copyright (c) 2014 Cong

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## The Pond / 彩游池塘（完整无尽原作）

Source: https://github.com/Zolmeister/pond/tree/68fa8b542bff6c405cce83a6bd433e16e7b4e7f6

Complete curved fish, six-circle collisions, raster-particle size growth, color/bar/orb cycles and infinite zone spawning are retained. First-party source and programmatic art are GPL-3.0-or-later; the Chinese host and new catalog SVG are GPL-3.0-only. Full exact COPYING is in public/pond-LICENSE.txt and vendor/pond-original/upstream/COPYING.txt. Unused original media/font/loader/analytics are excluded.

Copyright 2013, Zolmeister

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.

# CARD Q source notice

CARD Q (纸牌争先) is by ABA Games, copyright 2021, MIT licensed. The complete game source is preserved byte for byte from `abagames/crisp-game-lib-games` commit `cfb39d2f988feb5918eb83697145b5a35adabf58`, path `docs/cardq/main.js`, Git blob `4fc0a9d5ff569e572c3856b25e476f8a5924337c`.

The new game uses the existing local crisp-game-lib 1.0.2 renderer/input/replay implementation, sounds-some-sounds generated music and effects, jsfx and mml-iterator. Keep the existing full notices at `public/crisp-original/LICENSES.txt`, their full source archives and licensing evidence under `vendor/crisp-original`, and the shared lifecycle correspondence files. The new source map at `docs/cardq-source-map.json` identifies each component, commit and license path.

New Playgarden work consists of Chinese instructions, the thin React host selection, a read-only observer, the iframe document, original catalog SVG and targeted browser journey. These additions use GPL-3.0-only. Original card graphics and rank-10 sprite remain generated by the upstream source, and original generated BGM/SFX remain active through the existing audio lifecycle adapter.

No original gameplay or level has been shortened. This is an endless game, so its finite level count is 0. There is no finite campaign or final victory. The upstream duplicated `isPlacable` assignment in the idle check is deliberately preserved, including its AI scheduling effect. Existing Golf Cards differs substantially: it is a turn-based finite one-pile clearing exercise without rank wrapping, AI pressure, two-pile contention, moving boundary, replenishing queues or score multipliers.

## BlicblockJS / 六色拼落（完整无尽原作）

Source: https://github.com/cheshire137/blicblock-js/tree/05bafeedb8684e478cda9061e98406acff8d9a83

The original compiled Block, Tetromino and MainCtrl gameplay bodies are preserved verbatim, with exact editable CoffeeScript sources. Six colors, all seven tetromino families, 5x7 board, gravity cascades, timing, score and speed progression remain intact. Four original practice layouts are uncounted. New native host, timer/lifecycle adapter, Chinese UI, local best score and catalog SVG are GPL-3.0-only. Original programmatic CSS block colors/stripes are reused. No commercial screenshots, fonts, maps, flags or original dependencies are bundled.

The MIT License (MIT)

Copyright (c) 2014 Sarah Vessels

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

# MAKE MAZE source notice

MAKE MAZE (迷墙导金) is by ABA Games, copyright 2021, MIT licensed. The complete original source is preserved byte for byte from `abagames/crisp-game-lib-games` commit `cfb39d2f988feb5918eb83697145b5a35adabf58`, path `docs/makemaze/main.js`, Git blob `2c14b61efc3364a92eb45e0a0932fd88aa2dc72b`. Both the shipped main and source archive preserve all 7,651 bytes including CRLF line endings. Full original permission text is at `vendor/crisp-original/makemaze-LICENSE.txt` and in the existing shipped `public/crisp-original/LICENSES.txt`.

The game uses the existing local crisp-game-lib 1.0.2 renderer/input/replay implementation, sounds-some-sounds 2.0.0 procedural music and effects, jsfx, and mml-iterator 1.1.0. Retain their existing full source archives, build correspondence, copyright notices and complete MIT permissions under `vendor/crisp-original` and `public/crisp-original/LICENSES.txt`. The component commits and license paths are mapped in `docs/makemaze-source-map.json`. No new runtime library is added.

New Playgarden work comprises Chinese instructions, the thin React host selection, an observer returning copies only, an iframe document, original catalog SVG, a static integrity checker and one targeted browser journey. These additions are GPL-3.0-only. Original wall/collector/gold pixel patterns, particles, generated BGM and sound effects remain the upstream programmatic assets.

This is the complete original endless game: 16×18 scrolling editable walls, handed automatic wall-following collectors, gold multipliers, downward-exit detection, red angry collectors breaking walls, escape penalties with scroll acceleration, and loss when an uncollected gold scrolls above the screen. It adds zero finite levels. There is no finite campaign or final victory, and no gameplay or difficulty patch.

Original quirks are deliberately preserved: downward-exit detection uses nine paired scan sweeps; at most one board row shifts in a frame, including the rapid opening scroll; only the previous edited cell is suppressed during a held gesture; and escape deductions can make a genuinely earned-gold run finish at zero or negative score. Best score records the final run score rather than its highest intermediate score. The test therefore proves actual gold awards separately from the final record.

# COUNT source notice

COUNT (数形定格) is by ABA Games, copyright 2021, MIT licensed. The entire original `docs/count/main.js` is preserved byte for byte from `abagames/crisp-game-lib-games` commit `cfb39d2f988feb5918eb83697145b5a35adabf58`, Git blob `dd4e90ef23c2cadb2a4650fc43082d7dc59bbdbb`: 4,005 bytes, including 218 original CRLF line endings. The exact full MIT license is in `vendor/crisp-original/count-observe-LICENSE.txt` and is already included in `public/crisp-original/LICENSES.txt`.

This is a complete endless observation game with **0 finite levels**. The player counts objects matching any of the visible target shape/color icons, ignores size distractors, and stops an automatic counter at the correct total. Correct stops score one point; the original shows only target objects and the answer, then generates a new procedural turn. Incorrect or overdue stops reveal the answer and end the run. This is distinct from Bloom Tap's nine-cell whack-a-mole and matching-pair rules. No finite campaign, invented level count or final victory is claimed.

The nine original pixel sprites, layout, difficulty, timing, sounds and procedural background music are retained. COUNT only sets `isPlayingBgm: true`. It does not enable the engine's optional input replay. This adaptation does not add replay; the shared host must respect `supportsReplay: false` when explaining end-of-run behavior.

The game reuses local crisp-game-lib 1.0.2, sounds-some-sounds 2.0.0, modified jsfx and mml-iterator. Preserve every full existing upstream source archive, full permission notice and source correspondence record under `vendor/crisp-original/` and `public/crisp-original/LICENSES.txt`. The source map lists commits and exact license paths. The missing historic npm lockfile limitation for mml-iterator remains disclosed in the shared source correspondence; no exact historic install resolution is claimed.

New Playgarden Chinese instructions, thin React selection, iframe, read-only observer, catalog SVG, source checker and real-input browser journey use GPL-3.0-only. No new runtime dependency, external asset, install hook or network endpoint is introduced. The observer forwards original update and drawing calls unchanged and returns detached state/event copies. It does not alter random choices, object matching, input, counters, scores or outcomes.

## Zop

Source: https://github.com/Zolmeister/Zop at `fafaa4751df64634aee48d942062617c21acfb26`. The original complete Canvas gameplay core and approved first-party source snapshots are MIT ©2015 Zolmeister. Host additions are GPL-3.0-only. No old framework packages, fonts, tracker or sharing shell are included.

The MIT License (MIT)

Copyright (c) 2015 Zolmeister

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Swap — complete original 24-puzzle campaign and credits

Swap by Noah Moroze and Michael Yang. Original code, authored levels/tips and procedural Canvas graphics licensed CC-BY-SA-4.0. Fixed source: https://github.com/nmoroze/swap/tree/a3cfb7d2d59d37dd3778d5de685a206cca4f1206 . Exact full legal text: public/swap-LICENSE.txt and vendor/swap-original/upstream/LICENSE; original README attribution also retained.

Adapted for Playgarden on 2026-10-10. Adapter contributions GPL-3.0-only, pursuant to the one-way CC-BY-SA-4.0/GPLv3 compatibility listed at https://creativecommons.org/compatible-licenses/ . Untouched originals remain CC-BY-SA-4.0. Changes are identified in vendor/swap-original/NOTICE.md and source-map.json: per-mount engine scope; 30Hz pause/dispose/terminal lifecycle; responsive 640-coordinate Canvas; Chinese UI; held keyboard/touch input; strictly validated per-level saves; out-of-range guard; original pressure-switch scan order and inertial collision behavior preserved. Preferred editable original and adapted source ships in this repository.

The original separately credited music, images, Font Awesome, Open Sans, Keypress and external AddThis/page shell are not distributed. The adaptation has no audio track or remote runtime dependencies. All 24 authored puzzle maps are preserved; the 25th goal-free SWAP tableau is the ending and is not included in the level count.

## Heal’em All complete original six-stage campaign

Heal'em All — Playgarden adaptation, 2026-10-10

Original game: copyright 2013 Krzysztof Urbas and Paweł Madeja.
Programming/story: Krzysztof Urbas. Graphics: Paweł Madeja.
Fixed source: https://github.com/krzysu/game-off-2013/tree/66950cda39d2b91f114dcf1a0b0307972f24a68f

First-party code, maps and data: GPL-3.0-only.
Full license: LICENSE.txt
Playgarden adaptation source (bridge, host, integration scripts): GPL-3.0-only.
Provided without warranty. See the full license for the terms.

All seven runtime PNGs are unmodified Paweł Madeja artwork from the pinned
upstream app/images directory, licensed under Creative Commons Attribution 4.0.
License: https://creativecommons.org/licenses/by/4.0/
Full legal terms: licenses/CC-BY-4.0.txt
Presentation/scale/cropping in the game is controlled by the original spritesheets.

Quintus engine: (c) 2012 Pascal Rettig, Cykod LLC, used under MIT.
The upstream full MIT license separately states Copyright 2011 Cykod LLC;
both notices are retained. Full terms: licenses/Quintus-MIT.txt.
Embedded Underscore helpers: (c) 2009–2012 Jeremy Ashkenas, DocumentCloud Inc., MIT.
Full terms: licenses/Underscore-MIT.txt.
John Resig Simple JavaScript Inheritance: Copyright 2008 John Resig, MIT.
Full terms and source-header provenance: licenses/Resig-MIT.txt.

Modifications: Chinese accessible HTML menus, touch controls and HUD; isolated
960×640 logical canvas; owned input, loading, RAF and disposal; pause on blur;
validated namespaced progress; read-only observations; local-only resources;
nonnegative empty ammunition; local game-specific infection-form hint.
Six original maps, spawns, random arrangements, physics, healing/reinfection,
alternate form, key/door objectives, lives, stars and complete ending retained.
The original soundtrack is excluded because per-file authorization was unclear.
No trackers, online fonts, social embeds, diagnostics or upstream build tools run.

Corresponding source: source.zip, distributed alongside this notice.
It includes all 48 original CoffeeScript modules (preferred form), the exact
compiled upstream game, maps, original engine/art, complete licenses/manifests,
adapted JavaScript/React source and reproducible adaptation instructions.

Full license files and corresponding source are distributed under public/heal-em-all/. The original seven PNGs are unmodified; the catalog card uses new GPL-3.0-only vector geometry.

## Flexbox Froggy — complete 24-lesson original

Thomas Park / Codepip, fixed source commit `9a6feab850a56cbe9ad90f3afcc95e88335bbec8` ([source](https://github.com/thomaspark/flexboxfroggy/tree/9a6feab850a56cbe9ad90f3afcc95e88335bbec8)). Original code, course text, translations and CSS: **MIT**. Twelve original unmodified frog/lilypad SVGs, including color-assistance variants: **CC-BY-3.0 Unported**, separately attributed to Thomas Park and not relicensed. Simplified Chinese translation: Tim Guo; full translator list retained in README. Readable jQuery 3.5.1 and embedded Sizzle: MIT, JS Foundation and other contributors. Animate.css 3.4.0: MIT, Daniel Eden (2015). Playgarden React host, sandbox bridge and lifecycle/security adaptation: GPL-3.0-only.

All 24 authored browser-Flexbox challenges, property help and original ending retained; ending is not an extra level. Equivalent valid CSS is checked by actual layout and matching frog/pad colors. Changes include local hosting, removed ads/analytics/remote fonts, namespaced persistence, cancellation, touch presentation and one-to-one matching. Original artwork is unchanged; attribution does not imply endorsement. Full licenses and attribution: `public/flexbox-froggy/NOTICE.txt`. Exact corresponding editable source: `public/flexbox-froggy/source.zip`; frozen source manifest: `vendor/flexbox-froggy-original/source-manifest.json`.

## Monkey Rally — complete original eight-puzzle campaign

Monkey Rally — complete original eight-puzzle campaign
Code: Anders Antila. Art and graphics: Erik Nahkala and Laura Kantti.
Original first-party code, authored levels, narrative and artwork: CC-BY-4.0.
https://creativecommons.org/licenses/by/4.0/
Fixed original source: https://github.com/antila/ludum-dare-28/tree/79abaad33db0e0b5bddf4500800de881e2bc738c

Playgarden modifications, 2026-10-10: isolated local original Phaser runtime,
six narrowly replaced engine utilities, responsive controls and Chinese captions,
safe tween lifecycle/pause and bounded commands, GID-aware original decoration,
namespaced validated progress and host-owned stage navigation. Adapter contributions
and replacement utilities are GPL-3.0-only. Original files retain their own licenses.
No author endorsement is implied. Music and third-party bitmap font are omitted.
The original credits illustration's music attribution to Raxl Snaxel is retained.

Preferred editable sources and exact corresponding-source ZIP: ./source.zip
The engine remains the audited readable Phaser 1.1.3/Pixi bundle (99.58% original
bytes retained), with complete component notices below and in ./licenses/.
No raw excluded engine helper bodies, external soundtrack or font are shipped.

Retained engine notices: Phaser / Richard Davey and Photon Storm; Pixi / Mathew
Groves; PolyK / Ivan Kuckir; QuadTree / Timo Hausmann; JS Signals / Miller Medeiros;
Tween.js and Robert Penner; EventTarget / Mr.doob; jQuery Foundation utilities;
Nonsense inspiration / Josh Faul (informal permissive grant); Alea/Mash /
Johannes Baagøe. Exact sources/hashes are in the corresponding source manifests.

=== Original first-party CC-BY-4.0 legal text ===
You are free to:

    Share — copy and redistribute the material in any medium or format
    Adapt — remix, transform, and build upon the material
    for any purpose, even commercially.

    The licensor cannot revoke these freedoms as long as you follow the license terms.

Under the following terms:

    Attribution — You must give appropriate credit, provide a link to the license, and indicate if changes were made. You may do so in any reasonable manner, but not in any way that suggests the licensor endorses you or your use.


--------------------------------------------------------------------------------

Attribution 4.0 International

Creative Commons Corporation (“Creative Commons”) is not a law firm and does not provide legal services or legal advice. Distribution of Creative Commons public licenses does not create a lawyer-client or other relationship. Creative Commons makes its licenses and related information available on an “as-is” basis. Creative Commons gives no warranties regarding its licenses, any material licensed under their terms and conditions, or any related information. Creative Commons disclaims all liability for damages resulting from their use to the fullest extent possible.

Using Creative Commons Public Licenses

Creative Commons public licenses provide a standard set of terms and conditions that creators and other rights holders may use to share original works of authorship and other material subject to copyright and certain other rights specified in the public license below. The following considerations are for informational purposes only, are not exhaustive, and do not form part of our licenses.

    Considerations for licensors: Our public licenses are intended for use by those authorized to give the public permission to use material in ways otherwise restricted by copyright and certain other rights. Our licenses are irrevocable. Licensors should read and understand the terms and conditions of the license they choose before applying it. Licensors should also secure all rights necessary before applying our licenses so that the public can reuse the material as expected. Licensors should clearly mark any material not subject to the license. This includes other CC-licensed material, or material used under an exception or limitation to copyright. More considerations for licensors.

    Considerations for the public: By using one of our public licenses, a licensor grants the public permission to use the licensed material under specified terms and conditions. If the licensor’s permission is not necessary for any reason–for example, because of any applicable exception or limitation to copyright–then that use is not regulated by the license. Our licenses grant only permissions under copyright and certain other rights that a licensor has authority to grant. Use of the licensed material may still be restricted for other reasons, including because others have copyright or other rights in the material. A licensor may make special requests, such as asking that all changes be marked or described. Although not required by our licenses, you are encouraged to respect those requests where reasonable. More considerations for the public.

Creative Commons Attribution 4.0 International Public License

By exercising the Licensed Rights (defined below), You accept and agree to be bound by the terms and conditions of this Creative Commons Attribution 4.0 International Public License ("Public License"). To the extent this Public License may be interpreted as a contract, You are granted the Licensed Rights in consideration of Your acceptance of these terms and conditions, and the Licensor grants You such rights in consideration of benefits the Licensor receives from making the Licensed Material available under these terms and conditions.

Section 1 – Definitions.

    Adapted Material means material subject to Copyright and Similar Rights that is derived from or based upon the Licensed Material and in which the Licensed Material is translated, altered, arranged, transformed, or otherwise modified in a manner requiring permission under the Copyright and Similar Rights held by the Licensor. For purposes of this Public License, where the Licensed Material is a musical work, performance, or sound recording, Adapted Material is always produced where the Licensed Material is synched in timed relation with a moving image.
    Adapter's License means the license You apply to Your Copyright and Similar Rights in Your contributions to Adapted Material in accordance with the terms and conditions of this Public License.
    Copyright and Similar Rights means copyright and/or similar rights closely related to copyright including, without limitation, performance, broadcast, sound recording, and Sui Generis Database Rights, without regard to how the rights are labeled or categorized. For purposes of this Public License, the rights specified in Section 2(b)(1)-(2) are not Copyright and Similar Rights.
    Effective Technological Measures means those measures that, in the absence of proper authority, may not be circumvented under laws fulfilling obligations under Article 11 of the WIPO Copyright Treaty adopted on December 20, 1996, and/or similar international agreements.
    Exceptions and Limitations means fair use, fair dealing, and/or any other exception or limitation to Copyright and Similar Rights that applies to Your use of the Licensed Material.
    Licensed Material means the artistic or literary work, database, or other material to which the Licensor applied this Public License.
    Licensed Rights means the rights granted to You subject to the terms and conditions of this Public License, which are limited to all Copyright and Similar Rights that apply to Your use of the Licensed Material and that the Licensor has authority to license.
    Licensor means the individual(s) or entity(ies) granting rights under this Public License.
    Share means to provide material to the public by any means or process that requires permission under the Licensed Rights, such as reproduction, public display, public performance, distribution, dissemination, communication, or importation, and to make material available to the public including in ways that members of the public may access the material from a place and at a time individually chosen by them.
    Sui Generis Database Rights means rights other than copyright resulting from Directive 96/9/EC of the European Parliament and of the Council of 11 March 1996 on the legal protection of databases, as amended and/or succeeded, as well as other essentially equivalent rights anywhere in the world.
    You means the individual or entity exercising the Licensed Rights under this Public License. Your has a corresponding meaning.

Section 2 – Scope.

    License grant.
        Subject to the terms and conditions of this Public License, the Licensor hereby grants You a worldwide, royalty-free, non-sublicensable, non-exclusive, irrevocable license to exercise the Licensed Rights in the Licensed Material to:
            reproduce and Share the Licensed Material, in whole or in part; and
            produce, reproduce, and Share Adapted Material.
        Exceptions and Limitations. For the avoidance of doubt, where Exceptions and Limitations apply to Your use, this Public License does not apply, and You do not need to comply with its terms and conditions.
        Term. The term of this Public License is specified in Section 6(a).
        Media and formats; technical modifications allowed. The Licensor authorizes You to exercise the Licensed Rights in all media and formats whether now known or hereafter created, and to make technical modifications necessary to do so. The Licensor waives and/or agrees not to assert any right or authority to forbid You from making technical modifications necessary to exercise the Licensed Rights, including technical modifications necessary to circumvent Effective Technological Measures. For purposes of this Public License, simply making modifications authorized by this Section 2(a)(4) never produces Adapted Material.
        Downstream recipients.
            Offer from the Licensor – Licensed Material. Every recipient of the Licensed Material automatically receives an offer from the Licensor to exercise the Licensed Rights under the terms and conditions of this Public License.
            No downstream restrictions. You may not offer or impose any additional or different terms or conditions on, or apply any Effective Technological Measures to, the Licensed Material if doing so restricts exercise of the Licensed Rights by any recipient of the Licensed Material.
        No endorsement. Nothing in this Public License constitutes or may be construed as permission to assert or imply that You are, or that Your use of the Licensed Material is, connected with, or sponsored, endorsed, or granted official status by, the Licensor or others designated to receive attribution as provided in Section 3(a)(1)(A)(i).

    Other rights.
        Moral rights, such as the right of integrity, are not licensed under this Public License, nor are publicity, privacy, and/or other similar personality rights; however, to the extent possible, the Licensor waives and/or agrees not to assert any such rights held by the Licensor to the limited extent necessary to allow You to exercise the Licensed Rights, but not otherwise.
        Patent and trademark rights are not licensed under this Public License.
        To the extent possible, the Licensor waives any right to collect royalties from You for the exercise of the Licensed Rights, whether directly or through a collecting society under any voluntary or waivable statutory or compulsory licensing scheme. In all other cases the Licensor expressly reserves any right to collect such royalties.

Section 3 – License Conditions.

Your exercise of the Licensed Rights is expressly made subject to the following conditions.

    Attribution.

        If You Share the Licensed Material (including in modified form), You must:
            retain the following if it is supplied by the Licensor with the Licensed Material:
                identification of the creator(s) of the Licensed Material and any others designated to receive attribution, in any reasonable manner requested by the Licensor (including by pseudonym if designated);
                a copyright notice;
                a notice that refers to this Public License;
                a notice that refers to the disclaimer of warranties;
                a URI or hyperlink to the Licensed Material to the extent reasonably practicable;
            indicate if You modified the Licensed Material and retain an indication of any previous modifications; and
            indicate the Licensed Material is licensed under this Public License, and include the text of, or the URI or hyperlink to, this Public License.
        You may satisfy the conditions in Section 3(a)(1) in any reasonable manner based on the medium, means, and context in which You Share the Licensed Material. For example, it may be reasonable to satisfy the conditions by providing a URI or hyperlink to a resource that includes the required information.
        If requested by the Licensor, You must remove any of the information required by Section 3(a)(1)(A) to the extent reasonably practicable.
        If You Share Adapted Material You produce, the Adapter's License You apply must not prevent recipients of the Adapted Material from complying with this Public License.

Section 4 – Sui Generis Database Rights.

Where the Licensed Rights include Sui Generis Database Rights that apply to Your use of the Licensed Material:

    for the avoidance of doubt, Section 2(a)(1) grants You the right to extract, reuse, reproduce, and Share all or a substantial portion of the contents of the database;
    if You include all or a substantial portion of the database contents in a database in which You have Sui Generis Database Rights, then the database in which You have Sui Generis Database Rights (but not its individual contents) is Adapted Material; and
    You must comply with the conditions in Section 3(a) if You Share all or a substantial portion of the contents of the database.

For the avoidance of doubt, this Section 4 supplements and does not replace Your obligations under this Public License where the Licensed Rights include other Copyright and Similar Rights.

Section 5 – Disclaimer of Warranties and Limitation of Liability.

    Unless otherwise separately undertaken by the Licensor, to the extent possible, the Licensor offers the Licensed Material as-is and as-available, and makes no representations or warranties of any kind concerning the Licensed Material, whether express, implied, statutory, or other. This includes, without limitation, warranties of title, merchantability, fitness for a particular purpose, non-infringement, absence of latent or other defects, accuracy, or the presence or absence of errors, whether or not known or discoverable. Where disclaimers of warranties are not allowed in full or in part, this disclaimer may not apply to You.
    To the extent possible, in no event will the Licensor be liable to You on any legal theory (including, without limitation, negligence) or otherwise for any direct, special, indirect, incidental, consequential, punitive, exemplary, or other losses, costs, expenses, or damages arising out of this Public License or use of the Licensed Material, even if the Licensor has been advised of the possibility of such losses, costs, expenses, or damages. Where a limitation of liability is not allowed in full or in part, this limitation may not apply to You.

    The disclaimer of warranties and limitation of liability provided above shall be interpreted in a manner that, to the extent possible, most closely approximates an absolute disclaimer and waiver of all liability.

Section 6 – Term and Termination.

    This Public License applies for the term of the Copyright and Similar Rights licensed here. However, if You fail to comply with this Public License, then Your rights under this Public License terminate automatically.

    Where Your right to use the Licensed Material has terminated under Section 6(a), it reinstates:
        automatically as of the date the violation is cured, provided it is cured within 30 days of Your discovery of the violation; or
        upon express reinstatement by the Licensor.
    For the avoidance of doubt, this Section 6(b) does not affect any right the Licensor may have to seek remedies for Your violations of this Public License.
    For the avoidance of doubt, the Licensor may also offer the Licensed Material under separate terms or conditions or stop distributing the Licensed Material at any time; however, doing so will not terminate this Public License.
    Sections 1, 5, 6, 7, and 8 survive termination of this Public License.

Section 7 – Other Terms and Conditions.

    The Licensor shall not be bound by any additional or different terms or conditions communicated by You unless expressly agreed.
    Any arrangements, understandings, or agreements regarding the Licensed Material not stated herein are separate from and independent of the terms and conditions of this Public License.

Section 8 – Interpretation.

    For the avoidance of doubt, this Public License does not, and shall not be interpreted to, reduce, limit, restrict, or impose conditions on any use of the Licensed Material that could lawfully be made without permission under this Public License.
    To the extent possible, if any provision of this Public License is deemed unenforceable, it shall be automatically reformed to the minimum extent necessary to make it enforceable. If the provision cannot be reformed, it shall be severed from this Public License without affecting the enforceability of the remaining terms and conditions.
    No term or condition of this Public License will be waived and no failure to comply consented to unless expressly agreed to by the Licensor.
    Nothing in this Public License constitutes or may be interpreted as a limitation upon, or waiver of, any privileges and immunities that apply to the Licensor or You, including from the legal processes of any jurisdiction or authority.


=== Alea-MIT.txt ===
Copyright (C) 2010 by Johannes Baagøe <baagoe@baagoe.org>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


=== EventDispatcher-MIT.txt ===
The MIT License

Copyright (c) 2011 Mr.doob

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


=== GPL-3.0.txt ===
GNU GENERAL PUBLIC LICENSE
Version 3, 29 June 2007

Copyright © 2007 Free Software Foundation, Inc. <https://fsf.org/>

Everyone is permitted to copy and distribute verbatim copies of this license document, but changing it is not allowed.

Preamble

The GNU General Public License is a free, copyleft license for software and other kinds of works.

The licenses for most software and other practical works are designed to take away your freedom to share and change the works. By contrast, the GNU General Public License is intended to guarantee your freedom to share and change all versions of a program--to make sure it remains free software for all its users. We, the Free Software Foundation, use the GNU General Public License for most of our software; it applies also to any other work released this way by its authors. You can apply it to your programs, too.

When we speak of free software, we are referring to freedom, not price. Our General Public Licenses are designed to make sure that you have the freedom to distribute copies of free software (and charge for them if you wish), that you receive source code or can get it if you want it, that you can change the software or use pieces of it in new free programs, and that you know you can do these things.

To protect your rights, we need to prevent others from denying you these rights or asking you to surrender the rights. Therefore, you have certain responsibilities if you distribute copies of the software, or if you modify it: responsibilities to respect the freedom of others.

For example, if you distribute copies of such a program, whether gratis or for a fee, you must pass on to the recipients the same freedoms that you received. You must make sure that they, too, receive or can get the source code. And you must show them these terms so they know their rights.

Developers that use the GNU GPL protect your rights with two steps: (1) assert copyright on the software, and (2) offer you this License giving you legal permission to copy, distribute and/or modify it.

For the developers' and authors' protection, the GPL clearly explains that there is no warranty for this free software. For both users' and authors' sake, the GPL requires that modified versions be marked as changed, so that their problems will not be attributed erroneously to authors of previous versions.

Some devices are designed to deny users access to install or run modified versions of the software inside them, although the manufacturer can do so. This is fundamentally incompatible with the aim of protecting users' freedom to change the software. The systematic pattern of such abuse occurs in the area of products for individuals to use, which is precisely where it is most unacceptable. Therefore, we have designed this version of the GPL to prohibit the practice for those products. If such problems arise substantially in other domains, we stand ready to extend this provision to those domains in future versions of the GPL, as needed to protect the freedom of users.

Finally, every program is threatened constantly by software patents. States should not allow patents to restrict development and use of software on general-purpose computers, but in those that do, we wish to avoid the special danger that patents applied to a free program could make it effectively proprietary. To prevent this, the GPL assures that patents cannot be used to render the program non-free.

The precise terms and conditions for copying, distribution and modification follow.

TERMS AND CONDITIONS

0. Definitions.

“This License” refers to version 3 of the GNU General Public License.

“Copyright” also means copyright-like laws that apply to other kinds of works, such as semiconductor masks.

“The Program” refers to any copyrightable work licensed under this License. Each licensee is addressed as “you”. “Licensees” and “recipients” may be individuals or organizations.

To “modify” a work means to copy from or adapt all or part of the work in a fashion requiring copyright permission, other than the making of an exact copy. The resulting work is called a “modified version” of the earlier work or a work “based on” the earlier work.

A “covered work” means either the unmodified Program or a work based on the Program.

To “propagate” a work means to do anything with it that, without permission, would make you directly or secondarily liable for infringement under applicable copyright law, except executing it on a computer or modifying a private copy. Propagation includes copying, distribution (with or without modification), making available to the public, and in some countries other activities as well.

To “convey” a work means any kind of propagation that enables other parties to make or receive copies. Mere interaction with a user through a computer network, with no transfer of a copy, is not conveying.

An interactive user interface displays “Appropriate Legal Notices” to the extent that it includes a convenient and prominently visible feature that (1) displays an appropriate copyright notice, and (2) tells the user that there is no warranty for the work (except to the extent that warranties are provided), that licensees may convey the work under this License, and how to view a copy of this License. If the interface presents a list of user commands or options, such as a menu, a prominent item in the list meets this criterion.

1. Source Code.
The “source code” for a work means the preferred form of the work for making modifications to it. “Object code” means any non-source form of a work.

A “Standard Interface” means an interface that either is an official standard defined by a recognized standards body, or, in the case of interfaces specified for a particular programming language, one that is widely used among developers working in that language.

The “System Libraries” of an executable work include anything, other than the work as a whole, that (a) is included in the normal form of packaging a Major Component, but which is not part of that Major Component, and (b) serves only to enable use of the work with that Major Component, or to implement a Standard Interface for which an implementation is available to the public in source code form. A “Major Component”, in this context, means a major essential component (kernel, window system, and so on) of the specific operating system (if any) on which the executable work runs, or a compiler used to produce the work, or an object code interpreter used to run it.

The “Corresponding Source” for a work in object code form means all the source code needed to generate, install, and (for an executable work) run the object code and to modify the work, including scripts to control those activities. However, it does not include the work's System Libraries, or general-purpose tools or generally available free programs which are used unmodified in performing those activities but which are not part of the work. For example, Corresponding Source includes interface definition files associated with source files for the work, and the source code for shared libraries and dynamically linked subprograms that the work is specifically designed to require, such as by intimate data communication or control flow between those subprograms and other parts of the work.

The Corresponding Source need not include anything that users can regenerate automatically from other parts of the Corresponding Source.

The Corresponding Source for a work in source code form is that same work.

2. Basic Permissions.
All rights granted under this License are granted for the term of copyright on the Program, and are irrevocable provided the stated conditions are met. This License explicitly affirms your unlimited permission to run the unmodified Program. The output from running a covered work is covered by this License only if the output, given its content, constitutes a covered work. This License acknowledges your rights of fair use or other equivalent, as provided by copyright law.

You may make, run and propagate covered works that you do not convey, without conditions so long as your license otherwise remains in force. You may convey covered works to others for the sole purpose of having them make modifications exclusively for you, or provide you with facilities for running those works, provided that you comply with the terms of this License in conveying all material for which you do not control copyright. Those thus making or running the covered works for you must do so exclusively on your behalf, under your direction and control, on terms that prohibit them from making any copies of your copyrighted material outside their relationship with you.

Conveying under any other circumstances is permitted solely under the conditions stated below. Sublicensing is not allowed; section 10 makes it unnecessary.

3. Protecting Users' Legal Rights From Anti-Circumvention Law.
No covered work shall be deemed part of an effective technological measure under any applicable law fulfilling obligations under article 11 of the WIPO copyright treaty adopted on 20 December 1996, or similar laws prohibiting or restricting circumvention of such measures.

When you convey a covered work, you waive any legal power to forbid circumvention of technological measures to the extent such circumvention is effected by exercising rights under this License with respect to the covered work, and you disclaim any intention to limit operation or modification of the work as a means of enforcing, against the work's users, your or third parties' legal rights to forbid circumvention of technological measures.

4. Conveying Verbatim Copies.
You may convey verbatim copies of the Program's source code as you receive it, in any medium, provided that you conspicuously and appropriately publish on each copy an appropriate copyright notice; keep intact all notices stating that this License and any non-permissive terms added in accord with section 7 apply to the code; keep intact all notices of the absence of any warranty; and give all recipients a copy of this License along with the Program.

You may charge any price or no price for each copy that you convey, and you may offer support or warranty protection for a fee.

5. Conveying Modified Source Versions.
You may convey a work based on the Program, or the modifications to produce it from the Program, in the form of source code under the terms of section 4, provided that you also meet all of these conditions:

     a) The work must carry prominent notices stating that you modified it, and giving a relevant date.

     b) The work must carry prominent notices stating that it is released under this License and any conditions added under section 7. This requirement modifies the requirement in section 4 to “keep intact all notices”.

     c) You must license the entire work, as a whole, under this License to anyone who comes into possession of a copy. This License will therefore apply, along with any applicable section 7 additional terms, to the whole of the work, and all its parts, regardless of how they are packaged. This License gives no permission to license the work in any other way, but it does not invalidate such permission if you have separately received it.

     d) If the work has interactive user interfaces, each must display Appropriate Legal Notices; however, if the Program has interactive interfaces that do not display Appropriate Legal Notices, your work need not make them do so.

A compilation of a covered work with other separate and independent works, which are not by their nature extensions of the covered work, and which are not combined with it such as to form a larger program, in or on a volume of a storage or distribution medium, is called an “aggregate” if the compilation and its resulting copyright are not used to limit the access or legal rights of the compilation's users beyond what the individual works permit. Inclusion of a covered work in an aggregate does not cause this License to apply to the other parts of the aggregate.

6. Conveying Non-Source Forms.
You may convey a covered work in object code form under the terms of sections 4 and 5, provided that you also convey the machine-readable Corresponding Source under the terms of this License, in one of these ways:

     a) Convey the object code in, or embodied in, a physical product (including a physical distribution medium), accompanied by the Corresponding Source fixed on a durable physical medium customarily used for software interchange.

     b) Convey the object code in, or embodied in, a physical product (including a physical distribution medium), accompanied by a written offer, valid for at least three years and valid for as long as you offer spare parts or customer support for that product model, to give anyone who possesses the object code either (1) a copy of the Corresponding Source for all the software in the product that is covered by this License, on a durable physical medium customarily used for software interchange, for a price no more than your reasonable cost of physically performing this conveying of source, or (2) access to copy the Corresponding Source from a network server at no charge.

     c) Convey individual copies of the object code with a copy of the written offer to provide the Corresponding Source. This alternative is allowed only occasionally and noncommercially, and only if you received the object code with such an offer, in accord with subsection 6b.

     d) Convey the object code by offering access from a designated place (gratis or for a charge), and offer equivalent access to the Corresponding Source in the same way through the same place at no further charge. You need not require recipients to copy the Corresponding Source along with the object code. If the place to copy the object code is a network server, the Corresponding Source may be on a different server (operated by you or a third party) that supports equivalent copying facilities, provided you maintain clear directions next to the object code saying where to find the Corresponding Source. Regardless of what server hosts the Corresponding Source, you remain obligated to ensure that it is available for as long as needed to satisfy these requirements.

     e) Convey the object code using peer-to-peer transmission, provided you inform other peers where the object code and Corresponding Source of the work are being offered to the general public at no charge under subsection 6d.

A separable portion of the object code, whose source code is excluded from the Corresponding Source as a System Library, need not be included in conveying the object code work.

A “User Product” is either (1) a “consumer product”, which means any tangible personal property which is normally used for personal, family, or household purposes, or (2) anything designed or sold for incorporation into a dwelling. In determining whether a product is a consumer product, doubtful cases shall be resolved in favor of coverage. For a particular product received by a particular user, “normally used” refers to a typical or common use of that class of product, regardless of the status of the particular user or of the way in which the particular user actually uses, or expects or is expected to use, the product. A product is a consumer product regardless of whether the product has substantial commercial, industrial or non-consumer uses, unless such uses represent the only significant mode of use of the product.

“Installation Information” for a User Product means any methods, procedures, authorization keys, or other information required to install and execute modified versions of a covered work in that User Product from a modified version of its Corresponding Source. The information must suffice to ensure that the continued functioning of the modified object code is in no case prevented or interfered with solely because modification has been made.

If you convey an object code work under this section in, or with, or specifically for use in, a User Product, and the conveying occurs as part of a transaction in which the right of possession and use of the User Product is transferred to the recipient in perpetuity or for a fixed term (regardless of how the transaction is characterized), the Corresponding Source conveyed under this section must be accompanied by the Installation Information. But this requirement does not apply if neither you nor any third party retains the ability to install modified object code on the User Product (for example, the work has been installed in ROM).

The requirement to provide Installation Information does not include a requirement to continue to provide support service, warranty, or updates for a work that has been modified or installed by the recipient, or for the User Product in which it has been modified or installed. Access to a network may be denied when the modification itself materially and adversely affects the operation of the network or violates the rules and protocols for communication across the network.

Corresponding Source conveyed, and Installation Information provided, in accord with this section must be in a format that is publicly documented (and with an implementation available to the public in source code form), and must require no special password or key for unpacking, reading or copying.

7. Additional Terms.
“Additional permissions” are terms that supplement the terms of this License by making exceptions from one or more of its conditions. Additional permissions that are applicable to the entire Program shall be treated as though they were included in this License, to the extent that they are valid under applicable law. If additional permissions apply only to part of the Program, that part may be used separately under those permissions, but the entire Program remains governed by this License without regard to the additional permissions.

When you convey a copy of a covered work, you may at your option remove any additional permissions from that copy, or from any part of it. (Additional permissions may be written to require their own removal in certain cases when you modify the work.) You may place additional permissions on material, added by you to a covered work, for which you have or can give appropriate copyright permission.

Notwithstanding any other provision of this License, for material you add to a covered work, you may (if authorized by the copyright holders of that material) supplement the terms of this License with terms:

     a) Disclaiming warranty or limiting liability differently from the terms of sections 15 and 16 of this License; or

     b) Requiring preservation of specified reasonable legal notices or author attributions in that material or in the Appropriate Legal Notices displayed by works containing it; or

     c) Prohibiting misrepresentation of the origin of that material, or requiring that modified versions of such material be marked in reasonable ways as different from the original version; or

     d) Limiting the use for publicity purposes of names of licensors or authors of the material; or

     e) Declining to grant rights under trademark law for use of some trade names, trademarks, or service marks; or

     f) Requiring indemnification of licensors and authors of that material by anyone who conveys the material (or modified versions of it) with contractual assumptions of liability to the recipient, for any liability that these contractual assumptions directly impose on those licensors and authors.

All other non-permissive additional terms are considered “further restrictions” within the meaning of section 10. If the Program as you received it, or any part of it, contains a notice stating that it is governed by this License along with a term that is a further restriction, you may remove that term. If a license document contains a further restriction but permits relicensing or conveying under this License, you may add to a covered work material governed by the terms of that license document, provided that the further restriction does not survive such relicensing or conveying.

If you add terms to a covered work in accord with this section, you must place, in the relevant source files, a statement of the additional terms that apply to those files, or a notice indicating where to find the applicable terms.

Additional terms, permissive or non-permissive, may be stated in the form of a separately written license, or stated as exceptions; the above requirements apply either way.

8. Termination.
You may not propagate or modify a covered work except as expressly provided under this License. Any attempt otherwise to propagate or modify it is void, and will automatically terminate your rights under this License (including any patent licenses granted under the third paragraph of section 11).

However, if you cease all violation of this License, then your license from a particular copyright holder is reinstated (a) provisionally, unless and until the copyright holder explicitly and finally terminates your license, and (b) permanently, if the copyright holder fails to notify you of the violation by some reasonable means prior to 60 days after the cessation.

Moreover, your license from a particular copyright holder is reinstated permanently if the copyright holder notifies you of the violation by some reasonable means, this is the first time you have received notice of violation of this License (for any work) from that copyright holder, and you cure the violation prior to 30 days after your receipt of the notice.

Termination of your rights under this section does not terminate the licenses of parties who have received copies or rights from you under this License. If your rights have been terminated and not permanently reinstated, you do not qualify to receive new licenses for the same material under section 10.

9. Acceptance Not Required for Having Copies.
You are not required to accept this License in order to receive or run a copy of the Program. Ancillary propagation of a covered work occurring solely as a consequence of using peer-to-peer transmission to receive a copy likewise does not require acceptance. However, nothing other than this License grants you permission to propagate or modify any covered work. These actions infringe copyright if you do not accept this License. Therefore, by modifying or propagating a covered work, you indicate your acceptance of this License to do so.

10. Automatic Licensing of Downstream Recipients.
Each time you convey a covered work, the recipient automatically receives a license from the original licensors, to run, modify and propagate that work, subject to this License. You are not responsible for enforcing compliance by third parties with this License.

An “entity transaction” is a transaction transferring control of an organization, or substantially all assets of one, or subdividing an organization, or merging organizations. If propagation of a covered work results from an entity transaction, each party to that transaction who receives a copy of the work also receives whatever licenses to the work the party's predecessor in interest had or could give under the previous paragraph, plus a right to possession of the Corresponding Source of the work from the predecessor in interest, if the predecessor has it or can get it with reasonable efforts.

You may not impose any further restrictions on the exercise of the rights granted or affirmed under this License. For example, you may not impose a license fee, royalty, or other charge for exercise of rights granted under this License, and you may not initiate litigation (including a cross-claim or counterclaim in a lawsuit) alleging that any patent claim is infringed by making, using, selling, offering for sale, or importing the Program or any portion of it.

11. Patents.
A “contributor” is a copyright holder who authorizes use under this License of the Program or a work on which the Program is based. The work thus licensed is called the contributor's “contributor version”.

A contributor's “essential patent claims” are all patent claims owned or controlled by the contributor, whether already acquired or hereafter acquired, that would be infringed by some manner, permitted by this License, of making, using, or selling its contributor version, but do not include claims that would be infringed only as a consequence of further modification of the contributor version. For purposes of this definition, “control” includes the right to grant patent sublicenses in a manner consistent with the requirements of this License.

Each contributor grants you a non-exclusive, worldwide, royalty-free patent license under the contributor's essential patent claims, to make, use, sell, offer for sale, import and otherwise run, modify and propagate the contents of its contributor version.

In the following three paragraphs, a “patent license” is any express agreement or commitment, however denominated, not to enforce a patent (such as an express permission to practice a patent or covenant not to sue for patent infringement). To “grant” such a patent license to a party means to make such an agreement or commitment not to enforce a patent against the party.

If you convey a covered work, knowingly relying on a patent license, and the Corresponding Source of the work is not available for anyone to copy, free of charge and under the terms of this License, through a publicly available network server or other readily accessible means, then you must either (1) cause the Corresponding Source to be so available, or (2) arrange to deprive yourself of the benefit of the patent license for this particular work, or (3) arrange, in a manner consistent with the requirements of this License, to extend the patent license to downstream recipients. “Knowingly relying” means you have actual knowledge that, but for the patent license, your conveying the covered work in a country, or your recipient's use of the covered work in a country, would infringe one or more identifiable patents in that country that you have reason to believe are valid.

If, pursuant to or in connection with a single transaction or arrangement, you convey, or propagate by procuring conveyance of, a covered work, and grant a patent license to some of the parties receiving the covered work authorizing them to use, propagate, modify or convey a specific copy of the covered work, then the patent license you grant is automatically extended to all recipients of the covered work and works based on it.

A patent license is “discriminatory” if it does not include within the scope of its coverage, prohibits the exercise of, or is conditioned on the non-exercise of one or more of the rights that are specifically granted under this License. You may not convey a covered work if you are a party to an arrangement with a third party that is in the business of distributing software, under which you make payment to the third party based on the extent of your activity of conveying the work, and under which the third party grants, to any of the parties who would receive the covered work from you, a discriminatory patent license (a) in connection with copies of the covered work conveyed by you (or copies made from those copies), or (b) primarily for and in connection with specific products or compilations that contain the covered work, unless you entered into that arrangement, or that patent license was granted, prior to 28 March 2007.

Nothing in this License shall be construed as excluding or limiting any implied license or other defenses to infringement that may otherwise be available to you under applicable patent law.

12. No Surrender of Others' Freedom.
If conditions are imposed on you (whether by court order, agreement or otherwise) that contradict the conditions of this License, they do not excuse you from the conditions of this License. If you cannot convey a covered work so as to satisfy simultaneously your obligations under this License and any other pertinent obligations, then as a consequence you may not convey it at all. For example, if you agree to terms that obligate you to collect a royalty for further conveying from those to whom you convey the Program, the only way you could satisfy both those terms and this License would be to refrain entirely from conveying the Program.

13. Use with the GNU Affero General Public License.
Notwithstanding any other provision of this License, you have permission to link or combine any covered work with a work licensed under version 3 of the GNU Affero General Public License into a single combined work, and to convey the resulting work. The terms of this License will continue to apply to the part which is the covered work, but the special requirements of the GNU Affero General Public License, section 13, concerning interaction through a network will apply to the combination as such.

14. Revised Versions of this License.
The Free Software Foundation may publish revised and/or new versions of the GNU General Public License from time to time. Such new versions will be similar in spirit to the present version, but may differ in detail to address new problems or concerns.

Each version is given a distinguishing version number. If the Program specifies that a certain numbered version of the GNU General Public License “or any later version” applies to it, you have the option of following the terms and conditions either of that numbered version or of any later version published by the Free Software Foundation. If the Program does not specify a version number of the GNU General Public License, you may choose any version ever published by the Free Software Foundation.

If the Program specifies that a proxy can decide which future versions of the GNU General Public License can be used, that proxy's public statement of acceptance of a version permanently authorizes you to choose that version for the Program.

Later license versions may give you additional or different permissions. However, no additional obligations are imposed on any author or copyright holder as a result of your choosing to follow a later version.

15. Disclaimer of Warranty.
THERE IS NO WARRANTY FOR THE PROGRAM, TO THE EXTENT PERMITTED BY APPLICABLE LAW. EXCEPT WHEN OTHERWISE STATED IN WRITING THE COPYRIGHT HOLDERS AND/OR OTHER PARTIES PROVIDE THE PROGRAM “AS IS” WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE. THE ENTIRE RISK AS TO THE QUALITY AND PERFORMANCE OF THE PROGRAM IS WITH YOU. SHOULD THE PROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF ALL NECESSARY SERVICING, REPAIR OR CORRECTION.

16. Limitation of Liability.
IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING WILL ANY COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MODIFIES AND/OR CONVEYS THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED TO LOSS OF DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY YOU OR THIRD PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER PROGRAMS), EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

17. Interpretation of Sections 15 and 16.
If the disclaimer of warranty and limitation of liability provided above cannot be given local legal effect according to their terms, reviewing courts shall apply local law that most closely approximates an absolute waiver of all civil liability in connection with the Program, unless a warranty or assumption of liability accompanies a copy of the Program in return for a fee.

END OF TERMS AND CONDITIONS

How to Apply These Terms to Your New Programs

If you develop a new program, and you want it to be of the greatest possible use to the public, the best way to achieve this is to make it free software which everyone can redistribute and change under these terms.

To do so, attach the following notices to the program. It is safest to attach them to the start of each source file to most effectively state the exclusion of warranty; and each file should have at least the “copyright” line and a pointer to where the full notice is found.

     <one line to give the program's name and a brief idea of what it does.>
     Copyright (C) <year>  <name of author>

     This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

     This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License for more details.

     You should have received a copy of the GNU General Public License along with this program.  If not, see <https://www.gnu.org/licenses/>.

Also add information on how to contact you by electronic and paper mail.

If the program does terminal interaction, make it output a short notice like this when it starts in an interactive mode:

     <program>  Copyright (C) <year>  <name of author>
     This program comes with ABSOLUTELY NO WARRANTY; for details type `show w'.
     This is free software, and you are welcome to redistribute it under certain conditions; type `show c' for details.

The hypothetical commands `show w' and `show c' should show the appropriate parts of the General Public License. Of course, your program's commands might be different; for a GUI interface, you would use an “about box”.

You should also get your employer (if you work as a programmer) or school, if any, to sign a “copyright disclaimer” for the program, if necessary. For more information on this, and how to apply and follow the GNU GPL, see <https://www.gnu.org/licenses/>.

The GNU General Public License does not permit incorporating your program into proprietary programs. If your program is a subroutine library, you may consider it more useful to permit linking proprietary applications with the library. If this is what you want to do, use the GNU Lesser General Public License instead of this License. But first, please read <https://www.gnu.org/philosophy/why-not-lgpl.html>.


=== Nonsense-permission.txt ===
Nonsense by Josh Faul. Source: https://github.com/jocafa/Nonsense/blob/f79032f7aace8aedaf72e009c9d1f6134e242a38/README.md

License
Do whatever you want with this code. The consequenses of your actions are your own responsibility.


=== Phaser-MIT.txt ===
The MIT License (MIT)

Copyright (c) 2013 Richard Davey, Photon Storm Ltd.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


=== Pixi-MIT.txt ===
The MIT License

Copyright (c) 2013-2014 Mathew Groves

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


=== PolyK-MIT.txt ===
/*
	PolyK library
	url: http://polyk.ivank.net
	Released under MIT licence.

	Copyright (c) 2012 Ivan Kuckir

	Permission is hereby granted, free of charge, to any person
	obtaining a copy of this software and associated documentation
	files (the "Software"), to deal in the Software without
	restriction, including without limitation the rights to use,
	copy, modify, merge, publish, distribute, sublicense, and/or sell
	copies of the Software, and to permit persons to whom the
	Software is furnished to do so, subject to the following
	conditions:

	The above copyright notice and this permission notice shall be
	included in all copies or substantial portions of the Software.

	THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
	EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
	OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
	NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
	HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
	WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
	FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
	OTHER DEALINGS IN THE SOFTWARE.

	This is an amazing lib!

	slightly modified by mat groves (matgroves.com);
*/


=== QuadTree-MIT.txt ===
/**
* @copyright © 2012 Timo Hausmann
*
* Permission is hereby granted, free of charge, to any person obtaining
* a copy of this software and associated documentation files (the
* "Software"), to deal in the Software without restriction, including
* without limitation the rights to use, copy, modify, merge, publish,
* distribute, sublicense, and/or sell copies of the Software, and to
* permit persons to whom the Software is furnished to do so, subject to
* the following conditions:
*
* The above copyright notice and this permission notice shall be
* included in all copies or substantial portions of the Software.
*
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
* EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
* MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
* NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
* LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
* OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
* WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/


=== Signals-MIT.txt ===
Assembled full notice from original MIT declaration in Signals-header.txt and standard MIT terms.

The MIT License (MIT)

Copyright (c) Miller Medeiros

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


=== Signals-header.txt ===
/** @license
 * JS Signals <http://millermedeiros.github.com/js-signals/>
 * Released under the MIT license
 * Author: Miller Medeiros
 * Version: ::VERSION_NUMBER:: - Build: ::BUILD_NUMBER:: (::BUILD_DATE::)
 */


=== Tween-MIT.txt ===
The MIT License

Copyright (c) 2010-2012 Tween.js authors.

Easing equations Copyright (c) 2001 Robert Penner http://robertpenner.com/easing/

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


=== jQuery-2013-MIT.txt ===
Copyright 2013 jQuery Foundation and other contributors
http://jquery.com/

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## CSS Diner — complete original selector puzzles

CSS Diner by @flukeout and contributors, frozen at `flukeout/css-diner@566aaa01314caddc7a9034d793250cf2b8f12a4e`. Exactly 32 authored puzzles, the original table renderer and CSS-drawn plates, bentos, apples, oranges and pickles, the original selector-matching/exact-set checker, help, free selection and ending are retained. No extra generated levels are counted.

Original covered source and procedural artwork: MPL-2.0. Modified `public/css-diner/index.html` and `public/css-diner/js/restaurant.js`, and translated/adapted `public/css-diner/zh.js`, remain available under MPL-2.0. The separate React host and standalone bridge/styles are GPL-3.0-only. Combining these into the Playgarden larger work follows MPL-2.0 section 3.3; it does not remove the covered files' MPL availability. No Exhibit B incompatibility notice applies to any source file.

jQuery 1.11.0, including Sizzle 1.10.16: MIT, ©2005,2014 / ©2013 jQuery Foundation, Inc. and contributors. Readable official jQuery is byte-identical to the audited handoff, which verified equivalence with the upstream minified version. Sean Nessworthy's checker contribution notice remains in the modified runtime.

Only the ten hash-allowlisted handoff files were incorporated. Optional analytics, social sharing and its separately attributed popup snippet, scrollbar JS/CSS, icons, external fonts and nametag texture remain excluded. No upstream installer, dependency tree or runtime was executed locally.

Full exact licenses and original README are embedded in `public/css-diner/NOTICE.txt`; individual license files remain available. `public/css-diner/source.zip` contains complete editable original-cleared and modified sources, host/bridge sources, provenance, change patches, packaging scripts and the targeted E2E source. It is deterministic and every distributed file is recorded by size and SHA-256 in `vendor/css-diner-original/distribution-manifest.json`.

### Hyperspace Garbage Collection (four original stages and ending)

Original author razh, MIT; pinned commit `f5b93cbb57f653be4455f9dd5c130463b11abe2a`. Full original maps, material-dependent Box2D transport, finite-lived debris, matching capture triggers, lasers, tractor beams, doors, procedural Canvas art and original ending are retained. Box2dWeb 2.1.a.3 is zlib; RequireJS 2.1.9 and its source-only text 2.0.10 plugin use their MIT grants. The cleared source subset excludes the unverified audio and mixed-permission helpers. Playgarden host, lifecycle changes, scheduler, controls and original SVG cover are GPL-3.0-only. Full grants: `public/hyperspace-garbage-collection/NOTICE.txt`; source closure and changes: its `source.zip` and `ADAPTATION.md`.

## Avabranch — complete original endless four-line survival game

Original: Zolmeister, Copyright (c) 2013, MIT.
Pinned source: https://github.com/Zolmeister/avabranch/tree/4ab326b4a24d796328963da35c0d8d193d728496

Preserves the original Canvas renderer, four colored lives (red/yellow initially
alive), group/independent steering, mean-position merge animation, collision,
four color-specific revival/stat pickups, ten-second difficulty progression,
frame-rounded scoring, natural loss and restart. This is endless with zero
finite authored levels; the difficulty counter is not a campaign level count.

Original preferred editable sources and full MIT license are in
`vendor/avabranch-original/upstream/`. Approved silent inputs and exact original
file records are in `silent-base/` and `source-manifest.json`. Reproducible edits
are in `scripts/avabranch/adapt.py` and `DERIVATION.patch`. New Chinese host,
multitouch mapping UI, lifecycle/storage bridge, CSS, scripts, E2E and original
SVG card are GPL-3.0-only. Original-derived core files retain MIT notices.

No uncleared music, fonts, images, analytics or unused Crafty/jQuery are included.
Full component notices: `public/avabranch/NOTICE.txt`.
Exact corresponding source: `public/avabranch/source.zip`.
Complete final file digests: `vendor/avabranch-original/distribution-manifest.json`.

## Grid Garden — complete 28-lesson original

Thomas Park / Codepip, source commit `0e262f7272d4992340eb556bdb9b2d502cc59932` ([source](https://github.com/thomaspark/gridgarden/tree/0e262f7272d4992340eb556bdb9b2d502cc59932)). Original code, course text, translations and CSS: MIT. All nine original unmodified garden images (eight SVG, one PNG): CC-BY-3.0 Unported, separately attributed to Thomas Park under the author's explicit README grant. Simplified Chinese translation: Jin; full translator list retained in README. jQuery 3.5.1 and embedded Sizzle: MIT, JS Foundation and other contributors. Animate.css 3.4.0: MIT, Daniel Eden (2015), with original additional author comments retained. Owned Playgarden host, bridge, shell and lifecycle/security modifications: GPL-3.0-only.

All 28 original authored CSS Grid challenges, Chinese help, target classes and the uncounted harvest ending remain. The browser checks rendered position, width, height and treatment/plant type; valid equivalent CSS is accepted. Original artwork is unchanged. Changes include local hosting, removed analytics/promotions/remote fonts, validated namespaced saves, real pause/resume of remaining work, touch/keyboard help, responsive presentation and one-to-one matching. All 28 lessons must be individually solved to earn the harvest ending. Attribution does not imply endorsement. Full licenses: `public/grid-garden/NOTICE.txt`. Exact editable corresponding source: `public/grid-garden/source.zip`; identity manifest: `vendor/grid-garden-original/source-manifest.json`.

## Elevator Saga — complete 18 original programming challenges

Magnus Wolffelt, MIT, fixed e0c55bf8cf59243c32dc371b2cc7b2e3ec1664af. The original physics, passengers, random traffic, floors, elevators, capacities, event API, indicators and all original predicates are retained. Eighteen finite challenges are counted; the separate perpetual demo is not a finite level. The final challenge remains 2675 passengers within 1800 simulated seconds, maximum wait 45 seconds.

The original renderer styling and character icons remain, with a responsive DOM adapter. Player code executes only in a terminable blob worker inside an opaque sandbox iframe. The original simulation/controller is unchanged; the unnecessary MDN Math.sign shim is removed from base.js. The official Font Awesome 4.7.0 TTF replaces ambiguous 4.1 binary attribution: Dave Gandy 2016, SIL OFL 1.1; CSS MIT. CodeMirror 4.12.0, Lodash 3.6.0 (with Underscore notice), Riot 1.0.2, and first-party Unobservable retain MIT. No Google fonts, analytics or unused jQuery/highlight runtime are included. Andrew Huth's paste-and-indent snippet in source-only original app.js has its Unlicense dedication preserved. New Chinese adapter, worker boundary, host, code, tests, and schematic cover are GPL-3.0-only.

Full grants: public/elevator-saga/LICENSES.txt. Editable corresponding source: public/elevator-saga/source.zip. Source and distribution identity: vendor/elevator-saga-original/.


## Gridland original campaign

Original code, game design and graphics by Michael Townsend / doublespeak games, MPL-2.0. Fixed commit `06af02c3af7062aead04a1e6f67b6e59f3e4b6a1`, [source](https://github.com/doublespeakgames/gridland/tree/06af02c3af7062aead04a1e6f67b6e59f3e4b6a1). Complete original gameplay and nine original sprite sheets retained.

Original modified files remain MPL-2.0. Independent Playgarden host, Chinese text and lifecycle/storage adapters are GPL-3.0-only. jQuery2.0.3 (including Sizzle) and RequireJS2.1.8 use their original MIT grants, with exact official readable source and full notices. Unlicensed Base64 helper is replaced independently; separately credited music and audio are excluded. No remote analytics, external assets, social or donation actions.

[Complete component and dependency licenses](public/gridland-original/LICENSES.txt), [Playgarden GPL-3.0](public/gridland-original/Playgarden-GPL-3.0.txt), [complete preferred source and modifications](public/gridland-original/source.zip), [source manifest](vendor/gridland-original/source-manifest.json).


## SQL Murder Mystery（SQL迷案，完整原作案件）

- 原作：Joon Park、Cathy He / NUKnightLab，固定 a7aa22701bd41b24e905be387fb17326db982df9。
- 来源：https://github.com/NUKnightLab/sql-mysteries/tree/a7aa22701bd41b24e905be387fb17326db982df9
- 原代码 MIT，原始虚构案件与数据库、中文叙事译文 CC BY-SA 4.0：https://creativecommons.org/licenses/by-sa/4.0/legalcode 。原数据库及答案触发器完整逐字保留；一案件含两阶段调查，不编号为关卡。
- SQLite3.54.0 官方WASM与JS API为公有领域；生成的 Emscripten5.0.1 运行库保留MIT/NCSA、musl及compiler-rt全部原声明。精确官方SQLite源代码/合并源码ZIP包含在可下载源码中。
- 新增宿主、可终止worker、封面和打包脚本 GPL-3.0-only；不包含上游Vecteezy插图、外部字体/分析、旧网站JS或未清权SQL.js扩展。
- 完整逐项声明：public/sql-mystery/LICENSES.txt；GPL正文：public/sql-mystery/Playgarden-GPL-3.0.txt；可下载源码：public/sql-mystery/source.zip；文件来源与SHA：vendor/sql-mystery-original/source-manifest.json。

## The Evolution of Trust / 信任的进化

Nicky Case, fixed6ec45d73befdb922bd40654dd1c1c903a953562f. First-party source, art and text CC0-1.0; Chinese translation 吴桐、唐鳳 fixed07b31104a5409ff6f253701f594e284c80d448bd, explicit CC0. Full 25-choice repeated-game journey, tournament/evolution/noise experiments and sandbox; no enumerated finite levels. Nine explicitly attributed CC0 recordings retained. Seven restricted or unverifiable effects, the unlicensed font and third-party truce image are excluded and independently replaced.

Full component notices, audio provenance and CC0: public/evolution-of-trust/NOTICE.txt and THIRD-PARTY-NOTICES.txt. Editable source, immutable original mapping and build correspondence: third_party/evolution-of-trust/. Pixi4.4.3, Howler2.0.0, TweenJS0.6.2, Q1.5.1, MinPubSub0.0.2, Pegasus0.3.4-era and Balloon0.4.0 retain MIT/Apache-2.0/ISC/BSD-3-Clause/CC0 notices, not a blanket CC0 label. New host/lifecycle/accessibility and independent replacement assets GPL-3.0-only.

## Ghosted — original engine, all 13 maps and accompanying assets

- Author: Jani Nykänen; original notice: (c) 2024 Jani Nykänen.
- Source: https://github.com/jani-nykanen/ghosted/tree/846454c3b2f7509515cbcbf8852b09f7b7d98b24
- Actual root tree: 83ff106812650c02d8138d93a7073575965695ed.
- Original files: third_party/ghosted/original (all 52 Git files, including the unaltered README and LFS pointers).
- Exact LFS objects: third_party/ghosted/lfs (all four PNGs); public runtime uses the two verified image entities, not pointer text.
- Ghosted module source: public/games/ghosted/source.tar.gz; readable original/adapted/build material is included with per-file hashes. BUILDING.md requires the matching complete Playgarden source revision, separately linked by the deployed site footer.
- Scope: original 12 ordinary puzzles, naturally unlocked nightmare stage 13, original title/menu/control guide/ending, glyph art/atlas and local synthesized audio sequences. No third-party font binary or external music download.

The upstream repository has no standalone LICENSE. The MIT terms below were assembled by the integrator from the upstream README's root license declaration and its linked MIT text, retaining the original copyright. Repository-wide license attribution is not a claim of separately obtained per-asset authorization. The original editor TSX tile metadata is preserved but is upstream-stale; this package does not claim validated Tiled editing.

New Playgarden Chinese host, lifecycle bridge, build/test/check code and adapter contributions are GPL-3.0-only, with full terms at public/games/ghosted/PLAYGARDEN-COPYING.txt. Upstream MIT parts retain the following complete notice:

Ghosted — MIT notice assembled by the Playgarden integrator

The fixed upstream README links the MIT License and gives the following notice:
(c) 2024 Jani Nykänen

Upstream: https://github.com/jani-nykanen/ghosted/tree/846454c3b2f7509515cbcbf8852b09f7b7d98b24
License terms: https://opensource.org/license/mit
The upstream repository does not contain a separate LICENSE file. The original README is preserved under original/README.md. This is a faithful assembled notice, not a newly attributed upstream file or separate asset-specific permission.

MIT License

(c) 2024 Jani Nykänen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Black Hole Square — complete original 18-puzzle game

Original work: Black Hole Square by Quinten Clause. Fixed official source: https://github.com/Quinten/black-hole-square/tree/8d48aae2097613782ab18d5062e8a3906741baaa

This author-published 2024 revision already exposes all 18 original puzzles. Original code, maps, budgets, geometric artwork, starfield and synthesized audio retain MIT. The different later gated revision is not included. New host/adapter code is GPL-3.0-only.

The existing outlined title derives from Gugi (Copyright 2017 TAE System & Typefaces Co.). No font software is bundled. The separate OFL 1.1 text and provenance are preserved at third_party/black-hole-square/font-provenance/ and public/games/black-hole-square/Gugi-OFL.txt; neither the font grant nor its attribution is relabeled MIT/GPL.

Editable originals and adapted module: third_party/black-hole-square/. Reproducible module source: public/games/black-hole-square/source.tar.gz, generated by scripts/black-hole-square/package-source.py with the exact locked host build context. This is a module archive, not the entire host repository.

MIT License

Copyright (c) 2021 Quinten Clause

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Rollermaze

Jasper Renow-Clarke (picosonic), copyright 2024, MIT. Source pinned to 2a08f83fa3935fc981ac6efce26e2b9d6d34a5ed: https://github.com/picosonic/js13k-2024 . Complete original 25 maps and programmatic 3D gameplay assets retained. MicroW by xem is public domain, as its official README states. Full MIT and public-domain provenance are shipped under games/rollermaze/. Original font, specific Schubert music arrangement/MIDI, editor image and promotional artwork are excluded; system font and original short feedback are used instead. New host/adapter GPL-3.0-only. Preferred editable sources and deterministic module archive: third_party/rollermaze/, scripts/rollermaze/, games/rollermaze/source.tar.gz.

## ONOFF — complete original 25-level platform campaign

Original work by Daniel Marino and Brad Dunbar. Fixed official source: https://github.com/starzonmyarmz/js13k-2018/tree/cb1e2e4615af6195aeb0dade06c08738511dd3b6. Original code, 25 level definitions, SVG artwork, custom outlined glyphs and composed synthesized audio retain MIT. Levels 12/14/17 preserve original random generation; no numbered variants are fabricated. New host/input/lifecycle integration is GPL-3.0-only. No font binaries, external recordings, remote images or upstream build dependencies ship in the runtime.

The official README documents the authors creating the art, typeface, level layouts and music/effects. The historical package manifest says ISC; the later explicit root LICENSE supplies MIT and is preserved without substitution. Source/license audit: third_party/onoff/README.md. Editable sources: third_party/onoff/original and adapted. Complete module source with locked host build context: public/games/onoff/source.tar.gz. Optional editor code is in the source archive; the embedded runtime provides the complete original campaign.

MIT License

Copyright (c) 2018 Daniel Marino and Brad Dunbar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### TinyMusic

Only third-party runtime library, by Kevin Ennis. License copied from the official source pinned at https://github.com/kevincennis/TinyMusic/blob/ebc559c8a7a612b8157dc77fef622fbe9fa7a3a5/LICENSE. Original 2018 bundled source is preserved in original/src/tinymusic.js; adapted copy only adds explicit oscillator stop on cleanup.

The MIT License (MIT)

Copyright (c) 2014 Kevin Ennis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## Descensus 2 complete original descent
Tom W Hall, fixed commit 750003f12815a756ebd18634e88620c1050a1ec5. Source: https://github.com/TomWHall/Descensus2/tree/750003f12815a756ebd18634e88620c1050a1ec5

MIT License

Copyright (c) 2017 Tom W Hall

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Original TypeScript/p2/Pixi rules and sixteen cleared raster images retained. Three wood textures are newly generated at original dimensions; system serif text replaces the omitted bitmap font. Browser remains silent. Pinned readable MersenneTwister v0.2.3 is BSD-3-Clause; no assertion of exact parity with unidentified prior minification. p2, Pixi and their bundled MIT/BSD/CC0 components retain all notices in public/descensus-2/NOTICE.txt and licenses/. Two bounded Pixi uniform accessor closures replace dynamic code generation. Original and adapted editable code, complete notices, build tools and targeted test: public/descensus-2/source.zip. New Playgarden host, Chinese UI, lifecycle repairs, textures and packaging are GPL-3.0-only. Complete1000m campaign, zero numbered levels. No omitted audio, Constantia bitmap font, Mayang wood images, favicon or unclear MT minification is redistributed.

## Big2Small original Game Boy release and binjgb player

Big2Small v1.0.0 is Matthew D. Steele's unmodified released cartridge, from
https://mdsteele.games/big2small/download/ . Game code is GPL-3.0-or-later;
the author lists assets as CC BY 4.0, with CC0/public-domain contributions
including ArMM1998 and Pixel Pete. Original in-game credits remain intact.
See `public/retro/big2small/NOTICE.txt`, `public/retro/big2small/COPYING.txt`,
and `public/retro/big2small/big2small-v1.0.0.tar.gz` for notice, license and
complete corresponding source. The browser wrapper and catalog card are
original Playgarden work, not changes to the cartridge.

The separate binjgb binary/loader is Ben Smith's MIT-licensed emulator,
pinned at 666cb0c8cd52b9a34fcea8f4b3ff00f26dcba447. Full license and source
for the browser core are in `public/retro/binjgb/LICENSE.txt` and
`public/retro/binjgb/source.tar.gz`. The game loads no other ROM or BIOS.

## µCity original Game Boy Color release

µCity v1.3 is Antonio Niño Díaz's unmodified preferred cartridge at
https://codeberg.org/SkyLyrac/ucity/releases/tag/v1.3 , corresponding to
source commit d1880a2a112d7c26f16c0fc06a15b6c32fdc9137.
GPL-3.0-or-later code where marked; CC BY-SA 4.0 media; BSD-2-Clause GBT
Player. The source archive, GPL text, GBT Player notice, and credits are
published beside the cartridge in `public/retro/ucity/`. Optional Windows
editor binaries, sample ROMs, and the alternate save format are excluded.

## Bit Bang original Game Boy release

Bit Bang Games / StudioGuma, copyright 2024. The author-hosted web
cartridge of Mod 1 from https://bit-bang-games.itch.io/bit-bang is
unmodified, including the 64 original puzzles, art and sound. Game code
is GPL-3.0-or-later, game assets CC BY-SA 4.0 and hUGEDriver 6.1.1 is
public domain. The reproducible corresponding source archive and notices
are available from `public/retro/bit-bang/`. No external runtime assets,
author web player or other sample ROM is included.

## Libbet and the Magic Floor original Game Boy release

Unmodified v0.08 author cartridge from
https://github.com/pinobatch/libbet/releases/tag/v0.08. Martin Korth is
credited for the Magic Floor concept, Damian Yerrick for the Game Boy
port. The tagged game is zlib-licensed. Exact build inputs, editable
tiles and sprites, license, and the upstream permission note are
available in `public/retro/libbet/`. No other platform binary or BIOS
is redistributed. Playgarden only supplies its separate browser player
and catalog.

## Crayon Contraptions original 100-level campaign

Winchxyz's original MIT game is pinned at
https://github.com/winchxyz/crayon-contraptions/tree/4cc6e61bf939821fa73bf692767345d473fa5578 .
All 100 levels, all ten worlds, Planck.js 1.4.2 (MIT), the original
drawing code and synthesized sounds are preserved. Cabin Sketch and
Patrick Hand use exact locally bundled Google Fonts WOFF2 subsets under
the SIL Open Font License 1.1. See `public/crayon-contraptions/` for each
full notice and the source archive. The separate Playgarden host only
connects selection, progress, pause and audio, without changing puzzles.

## Hex-a-Hop 1.1.0 browser campaign

Tom Beaumont and contributors (GPL-2.0-or-later); Leaf Arcade browser
adaptation (combined GPL-3.0-or-later). Fixed Debian git20140926 original
source SHA-256 7c53916830db8f15fff87b4873acb83693d63b66e74cb36bcd39507bce1d56c0.
The original 100 boards, map and game rules are preserved. Audio retains
its individual CC BY 3.0, CC BY-SA 3.0 and public-domain attributions.
Open Sans 1.10 is Apache-2.0; fflate is MIT. The frozen build uses the
Emscripten 4.0.23 SDL browser renderer. See `/hex-a-hop/source/` for
notices, corresponding source and the Playgarden wrapper.
