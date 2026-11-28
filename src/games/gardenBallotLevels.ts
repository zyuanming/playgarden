// SPDX-License-Identifier: GPL-3.0-only
import type { BallotBoard } from "./gardenBallotLogic";
export const gardenBallotLevels = [
  {"id":"garden-ballot-01","title":"先看过半","candidates":"ABC","fixed":[["BCA",1],["ACB",1],["ABC",1],["BAC",1]],"cards":[["CAB","ABC","BAC"]],"goal":{"winner":"B"}},
  {"id":"garden-ballot-02","title":"转到第二顺位","candidates":"ABC","fixed":[["CBA",2],["BAC",1],["ACB",3],["CAB",2]],"cards":[["CAB","ABC","CBA"]],"goal":{"winner":"A"}},
  {"id":"garden-ballot-03","title":"最低票并列","candidates":"ABC","fixed":[["BAC",2],["CAB",3],["ACB",2],["BCA",2]],"cards":[["BCA","ACB","CBA"]],"goal":{"winner":"A"}},
  {"id":"garden-ballot-04","title":"首轮领先之后","candidates":"ABC","fixed":[["ABC",2],["CAB",1],["BAC",1],["CBA",2],["BCA",2],["ACB",3]],"cards":[["ABC","BAC","ACB"],["ABC","CAB","CBA"]],"goal":{"winner":"B"}},
  {"id":"garden-ballot-05","title":"三个偏好顺位","candidates":"ABC","fixed":[["CBA",2],["BCA",1],["ABC",1],["ACB",2],["BAC",2],["CAB",3]],"cards":[["ABC","BAC","BCA"],["CBA","CAB","BAC"]],"goal":{"winner":"A"}},
  {"id":"garden-ballot-06","title":"两个方案都能办到","candidates":"ABC","fixed":[["ACB",2],["ABC",3],["CAB",2],["BAC",2],["CBA",3],["BCA",2]],"cards":[["BAC","ABC","BCA"],["CBA","BAC","ABC"]],"goal":{"winner":"B"}},
  {"id":"garden-ballot-07","title":"指定先出局的展品","candidates":"ABCD","fixed":[["BACD",2],["DABC",1],["BADC",2],["CDAB",2],["CDBA",2],["CBDA",2]],"cards":[["ADCB","BCAD","CDAB"],["DACB","BCDA","DABC"]],"goal":{"winner":"C","firstOut":"D"}},
  {"id":"garden-ballot-08","title":"换个淘汰顺序","candidates":"ABCD","fixed":[["BACD",2],["DACB",3],["CDAB",3],["CBAD",2],["ACDB",2],["BCDA",1]],"cards":[["DCBA","DABC","BACD"],["DBCA","ABCD","BCAD"]],"goal":{"winner":"A","firstOut":"D"}},
  {"id":"garden-ballot-09","title":"最终两强","candidates":"ABCD","fixed":[["ACDB",2],["BCAD",1],["CBAD",3],["DBAC",2],["CDAB",1],["CABD",1],["ADCB",2]],"cards":[["DCAB","BDAC","DCBA"],["ADBC","BCAD","CDBA"],["DBAC","ABDC","CBDA"]],"goal":{"winner":"C","firstOut":"D","finalists":"AC"}},
  {"id":"garden-ballot-10","title":"先转再胜出","candidates":"ABCD","fixed":[["BDCA",2],["ABDC",2],["CADB",2],["DCBA",2],["BADC",1],["ADBC",1],["BCAD",2]],"cards":[["ACBD","DBAC","ABDC"],["BACD","CABD","DACB"],["DCAB","CABD","ACDB"]],"goal":{"winner":"B","firstOut":"D","finalists":"AB"}},
  {"id":"garden-ballot-11","title":"同样冠军不同顺序","candidates":"ABCDE","fixed":[["DACBE",2],["BDEAC",2],["ACDEB",2],["ACBED",2],["BACDE",2],["EDABC",2],["BEACD",2]],"cards":[["DEABC","DCBEA","ECBDA"],["CBDAE","ECABD","ECBAD"],["EABCD","CDBAE","CAEDB"]],"goal":{"winner":"B","firstOut":"C","finalists":"AB"}},
  {"id":"garden-ballot-12","title":"闭园前的演算","candidates":"ABCDE","fixed":[["BADCE",2],["DABCE",1],["EBACD",3],["CEABD",2],["DCBAE",2],["ABDCE",2],["EDABC",2]],"cards":[["DEACB","CAEDB","BADCE"],["ABECD","ECDBA","BDACE"],["CDEBA","CDBEA","DCEAB"]],"goal":{"winner":"A","firstOut":"B","finalists":"AE"}},
] as const satisfies readonly BallotBoard[];
