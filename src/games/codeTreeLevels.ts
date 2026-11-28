// SPDX-License-Identifier: GPL-3.0-only
import type { CodeBoard } from "./codeTreeLogic";
export const codeTreeLevels = [
  {"id":"code-tree-01","title":"遇到同一开头","choices":[["0"],["00","1"]],"messages":[{"text":"ABBA","budget":6}]},
  {"id":"code-tree-02","title":"两个一样的报码","choices":[["0"],["10","0"],["11","1"]],"messages":[{"text":"ABAC","budget":6}]},
  {"id":"code-tree-03","title":"谁该用短码","choices":[["0","10"],["0","10"],["11"]],"messages":[{"text":"AAAABC","budget":8}]},
  {"id":"code-tree-04","title":"常用符号省一位","choices":[["0","100"],["0","10"],["101","110"],["111","11"]],"messages":[{"text":"AAAAABCCD","budget":16}]},
  {"id":"code-tree-05","title":"两张码表都合格","choices":[["0","1"],["00","10"],["01","11"]],"messages":[{"text":"ABCCBA","budget":10}]},
  {"id":"code-tree-06","title":"两封消息共用","choices":[["00","001","111"],["10","010","110"],["0","1","110"],["10","010","110"]],"messages":[{"text":"AAABBCCDDD","budget":24},{"text":"AABBBBCD","budget":18}]},
  {"id":"code-tree-07","title":"甲信超一位","choices":[["0","00","110"],["0","110","111"],["0","01","111"],["01","10","111"]],"messages":[{"text":"AAABBCCCDD","budget":22},{"text":"ABBBBCCCDDD","budget":24}]},
  {"id":"code-tree-08","title":"乙信也有限额","choices":[["00","10","1111"],["0","110","111"],["01","10","110"],["1","000","1110"],["10","001","110"]],"messages":[{"text":"ABBBCDE","budget":16},{"text":"AAABBCCCDDDEE","budget":38}]},
  {"id":"code-tree-09","title":"一半分支被占","choices":[["00","100","1111"],["0","010","1010"],["10","110","1000"],["0","100","1110"],["110","0011","1111"]],"messages":[{"text":"AAABCCCDDDEE","budget":37},{"text":"AAABBCDEEE","budget":29}]},
  {"id":"code-tree-10","title":"提早结束的信号","choices":[["00","010","100","1101"],["10","1001","1010","1101"],["00","01","1001","1110"],["01","110","0110","1001"],["11","111","0001","0110"]],"messages":[{"text":"AAABCCCDDEEE","budget":29},{"text":"ABBBCDDEEE","budget":25}]},
  {"id":"code-tree-11","title":"两种预算都紧","choices":[["0","01","10","11"],["0","100","0001","1110"],["010","110","0100","1000"],["100","0010","1110","1111"],["10","011","0001","0011"]],"messages":[{"text":"AABBBBCDDDE","budget":35},{"text":"ABCCDDDDDE","budget":33}]},
  {"id":"code-tree-12","title":"最后两封电报","choices":[["010","0011","0100","1110"],["00","110","0001","0101"],["10","0011","1101","1111"],["10","11","1001","1110"],["0","1","00","110"]],"messages":[{"text":"AAABBCCDDDEEE","budget":35},{"text":"AABBCCCCCDDEEE","budget":41}]},
] as const satisfies readonly CodeBoard[];
