// Independently transcribed from the 2026.12.07 PDF; see docs/source-audit.md.
export const SOURCE_FORMATS = [
  {
    id: "kdb",
    pages: [1],
    lengths: [11, 14],
  },
  {
    id: "ibk",
    pages: [1],
    lengths: [10, 11, 12, 14],
  },
  {
    id: "kb",
    pages: [1, 2],
    lengths: [10, 11, 12, 14],
  },
  {
    id: "hana",
    pages: [2, 22],
    lengths: [11, 12, 14],
  },
  {
    id: "suhyup",
    pages: [3],
    lengths: [11, 12, 14],
  },
  {
    id: "nh",
    pages: [4],
    lengths: [11, 12, 13, 14],
  },
  {
    id: "woori",
    pages: [5],
    lengths: [11, 12, 13, 14],
  },
  {
    id: "sc",
    pages: [5],
    lengths: [11, 14],
  },
  {
    id: "citi",
    pages: [6],
    lengths: [10, 11, 12, 13],
  },
  {
    id: "im-bank",
    pages: [7, 21],
    lengths: [7, 8, 9, 10, 11, 12, 13, 14],
  },
  {
    id: "busan",
    pages: [7],
    lengths: [12, 13],
  },
  {
    id: "gwangju",
    pages: [8],
    lengths: [12, 13],
  },
  {
    id: "jeju",
    pages: [8],
    lengths: [10, 12],
  },
  {
    id: "jeonbuk",
    pages: [8],
    lengths: [12, 13],
  },
  {
    id: "gyeongnam",
    pages: [8],
    lengths: [12, 13],
  },
  {
    id: "hsbc",
    pages: [10],
    lengths: [12],
  },
  {
    id: "deutsche",
    pages: [10],
    lengths: [10],
  },
  {
    id: "jpmc",
    pages: [10],
    lengths: [10],
  },
  {
    id: "boa",
    pages: [10],
    lengths: [12, 14],
  },
  {
    id: "bnp-paribas",
    pages: [10],
    lengths: [14],
  },
  {
    id: "hana-securities-cma",
    pages: [11],
    lengths: [14],
  },
  {
    id: "shinhan",
    pages: [12, 20],
    lengths: [11, 12, 13, 14],
  },
  {
    id: "kbank",
    pages: [13],
    lengths: [10, 12, 13, 14],
  },
  {
    id: "kakao",
    pages: [13],
    lengths: [13],
  },
  {
    id: "toss",
    pages: [13],
    lengths: [12],
  },
  {
    id: "suhyup-coop",
    pages: [3, 21],
    lengths: [12],
  },
  {
    id: "nh-coop",
    pages: [4],
    lengths: [13, 14],
  },
  {
    id: "kfcc",
    pages: [9],
    lengths: [13],
  },
  {
    id: "shinhyup",
    pages: [9, 21],
    lengths: [10, 11, 12, 13, 14],
  },
  {
    id: "savings-bank",
    pages: [9],
    lengths: [14],
  },
  {
    id: "forest",
    pages: [11],
    lengths: [12, 13],
  },
  {
    id: "post",
    pages: [11],
    lengths: [12, 13, 14],
  },
  {
    id: "kftc",
    pages: [22],
    lengths: [],
  },
  {
    id: "yuanta",
    pages: [14],
    lengths: [11, 12],
  },
  {
    id: "kb-sec",
    pages: [14],
    lengths: [9, 11],
  },
  {
    id: "mirae-asset",
    pages: [15],
    lengths: [8, 9, 10, 11, 12, 13, 14],
  },
  {
    id: "samsung-sec",
    pages: [15],
    lengths: [8, 10, 12, 14],
  },
  {
    id: "kis",
    pages: [16],
    lengths: [10, 12, 14],
  },
  {
    id: "nh-inv",
    pages: [16],
    lengths: [11],
  },
  {
    id: "kyobo-sec",
    pages: [16, 20],
    lengths: [11],
  },
  {
    id: "im-sec",
    pages: [16],
    lengths: [10],
  },
  {
    id: "hyundai-motor-sec",
    pages: [16, 21],
    lengths: [8, 10],
  },
  {
    id: "kiwoom",
    pages: [16],
    lengths: [8, 10],
  },
  {
    id: "ls-sec",
    pages: [17],
    lengths: [9, 11],
  },
  {
    id: "sk-sec",
    pages: [17],
    lengths: [9, 11],
  },
  {
    id: "daishin",
    pages: [17],
    lengths: [9, 11],
  },
  {
    id: "hanwha-inv",
    pages: [17],
    lengths: [10, 11, 13, 14],
  },
  {
    id: "hana-sec",
    pages: [17, 20],
    lengths: [8, 10, 11, 14],
  },
  {
    id: "shinhan-inv",
    pages: [18, 20],
    lengths: [11],
  },
  {
    id: "db-sec",
    pages: [18],
    lengths: [9, 11],
  },
  {
    id: "eugene-inv",
    pages: [18, 20],
    lengths: [11],
  },
  {
    id: "meritz",
    pages: [18],
    lengths: [10, 11],
  },
  {
    id: "kakaopay-sec",
    pages: [18, 21],
    lengths: [11],
  },
  {
    id: "bookook-sec",
    pages: [19],
    lengths: [11],
  },
  {
    id: "shinyoung-sec",
    pages: [19],
    lengths: [9, 12],
  },
  {
    id: "cape-inv",
    pages: [19],
    lengths: [11, 14],
  },
  {
    id: "woori-inv",
    pages: [19, 21],
    lengths: [11],
  },
] as const;

export const HSBC_SOURCE_RANGES = [
  {
    category: "ordinary",
    ranges: [
      [21, 30],
      [296, 297],
      [711, 712],
      [783, 784],
      [900, 903],
      [985, 994],
    ],
  },
  {
    category: "savings",
    ranges: [
      [66, 69],
      [72, 73],
      [83, 83],
      [221, 223],
      [306, 307],
      [407, 407],
      [461, 465],
      [702, 703],
      [863, 863],
    ],
  },
  {
    category: "current",
    ranges: [
      [1, 10],
      [76, 79],
    ],
  },
  { category: "corporate-free", ranges: [[86, 89]] },
] as const;
