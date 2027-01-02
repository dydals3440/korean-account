import { cmsServices } from "../../define";
import { expandCodes } from "../../detection/_internal/expand-codes";
import type {
  AccountPattern,
  CmsService,
  DigitCondition,
  SubjectCategory,
  SubjectGroup,
} from "../../types";
import { getInstitution } from "../get-institution";
import {
  type KftcCodeColumn,
  type KftcRow,
  printedCodes,
  printedGroups,
} from "./kftc-table.fixtures";

// How each printed cell is read. Words without an entry here stop the reading with an error, so
// a new edition of the table cannot change a rule unnoticed.

/** One printed format, or one of its subject codes, as the registry would declare it. */
export interface PrintedFormat {
  readonly institutionId: string;
  /** The table does not classify its formats, so `kind` is missing. */
  readonly pattern: Omit<AccountPattern, "kind">;
}

/** A single subject code with the category and name the table gives it. */
interface PrintedSubject {
  readonly code: string;
  readonly category: SubjectCategory;
  readonly label?: string | undefined;
}

const CATEGORY_OF_COLUMN: Readonly<Record<KftcCodeColumn, SubjectCategory>> = {
  보통: "ordinary",
  국고: "treasury",
  저축: "savings",
  자유저축: "free-savings",
  가계당좌: "household-current",
  당좌: "current",
  기업자유: "corporate-free",
  YES: "yes",
  연계: "linked",
  기타: "other",
};

const SERVICE_COLUMNS: readonly CmsService[] = [
  "virtualAccount",
  "directDebit",
  "directCredit",
  "additionalServices",
];

const NO_CODES: readonly SubjectGroup[] = [];

/** Cells of the code columns that hold words besides codes. */
const WORDED_CELLS: Readonly<Record<string, readonly SubjectGroup[]>> = {
  "○": NO_CODES,
  적금: NO_CODES,
  구가상계좌: NO_CODES,
  신가상계좌: NO_CODES,
  "구가상계좌(HMC,삼성,미래에셋,현대,NH,한화증권만가능)": NO_CODES,
  계정과목코드사용X: NO_CODES,
  계좌내과목코드를사용하지않음: NO_CODES,
  "계좌내과목코드를사용하지않음(00사용불가)": NO_CODES,
  "01,11('17.9.4삭제)": NO_CODES,
  // Any code but 00, so it is a condition (FIXED_DIGITS) rather than a list.
  "01~99": NO_CODES,

  "(가계종합)06": [{ category: "household-current", codes: ["06"], label: "가계종합" }],
  "적금(04,10,14,21,24,34,45,47,49,59,80)신탁(28,31,43,46,79,81,86,87,88)": [
    {
      category: "installment",
      codes: ["04", "10", "14", "21", "24", "34", "45", "47", "49", "59", "80"],
    },
    { category: "trust", codes: ["28", "31", "43", "46", "79", "81", "86", "87", "88"] },
  ],
  "적금(304,310,314,321,324,334,345,347,349,359,380)신탁(028,031,043,046,079,081,086,087,088)계좌구분1,2인경우":
    [
      {
        category: "installment",
        codes: ["304", "310", "314", "321", "324", "334", "345", "347", "349", "359", "380"],
      },
      {
        category: "trust",
        codes: ["028", "031", "043", "046", "079", "081", "086", "087", "088"],
      },
    ],
  "적금(354,360,384,394,398)신탁(028)계좌구분3,4,5인경우": [
    { category: "installment", codes: ["354", "360", "384", "394", "398"] },
    { category: "trust", codes: ["028"] },
  ],
  "가상보통예금(18)가상당좌예금(92)": [
    { category: "ordinary", codes: ["18"], label: "가상보통예금" },
    { category: "current", codes: ["92"], label: "가상당좌예금" },
  ],
  "가계종합예금(99)": [{ category: "household-current", codes: ["99"], label: "가계종합예금" }],
  "가계종합예금(0)": [{ category: "household-current", codes: ["0"], label: "가계종합예금" }],
  "가계종합예금(40,48)": [
    { category: "household-current", codes: ["40", "48"], label: "가계종합예금" },
  ],
  "적금(18)": [{ category: "installment", codes: ["18"] }],
  "적금(170,171,172,173,174,178)": [{ category: "installment", codes: ["170~174", "178"] }],
  "적금(200,202,205,208~209,212)": [
    { category: "installment", codes: ["200", "202", "205", "208~209", "212"] },
  ],
  "국민주청약저축예금(11)": [{ category: "savings", codes: ["11"], label: "국민주청약저축예금" }],
  "716(ISA)": [{ category: "isa", codes: ["716"] }],
  "과목코드:731('12.3.23부터)": [{ category: "other", codes: ["731"] }],
  "일일BEST(20)기업BEST(32)": [
    { category: "other", codes: ["20"], label: "일일BEST" },
    { category: "other", codes: ["32"], label: "기업BEST" },
  ],
  "일일BEST(220)기업BEST(232)": [
    { category: "other", codes: ["220"], label: "일일BEST" },
    { category: "other", codes: ["232"], label: "기업BEST" },
  ],
  가상계좌037: [{ category: "ordinary", codes: ["037"], label: "가상계좌" }],
  "910(가상계좌)": [{ category: "ordinary", codes: ["910"], label: "가상계좌" }],
  "듬뿍우대저축예금(05)31~33,49,80~88,40~48": [
    { category: "savings", codes: ["05"], label: "듬뿍우대저축예금" },
    { category: "other", codes: ["31~33", "49", "80~88", "40~48"] },
  ],
  "증권가상계좌(94)": [{ category: "linked", codes: ["94"], label: "증권가상계좌" }],
  "일반가상계좌(37)60(ISA)": [
    { category: "other", codes: ["37"], label: "일반가상계좌" },
    { category: "isa", codes: ["60"] },
  ],
  "청년희망펀드공익신탁298,268,269(ISA)": [
    { category: "trust", codes: ["298"], label: "청년희망펀드 공익신탁" },
    { category: "isa", codes: ["268", "269"] },
  ],
  "05,15,34,37,60,62,63,90,91,92(ISA)": [
    { category: "other", codes: ["05", "15", "34", "37", "60", "62", "63", "90", "91"] },
    { category: "isa", codes: ["92"] },
  ],
  "01,11,30,31,46,33(입금만가능)": [
    { category: "other", codes: ["01", "11", "30", "31", "46", "33"] },
  ],
};

/** What the change history (p.20–21) says about codes the table prints without a name. */
const NAMED_IN_HISTORY: Readonly<Record<string, Partial<PrintedSubject>>> = {
  ...Object.fromEntries(
    expandCodes(["50~59"]).map((code) => [`kiwoom ${code}`, { category: "isa" } as const]),
  ),
  "kiwoom 74": { label: "GFD계좌" },
  "im-bank 999": { label: "모임통장용 가상계좌" },
};

/** Words anywhere in a row that fix digits. */
const FIXED_DIGITS: readonly (readonly [words: string, condition: DigitCondition])[] = [
  ["0-고객지정번호", { start: 0, oneOf: ["0"] }],
  ["9-고객지정번호", { start: 0, oneOf: ["9"] }],
  ['"9"과목(3)', { start: 0, oneOf: ["9"] }],
  ["일련번호(9는고정)", { start: 3, oneOf: ["9"] }],
  ["8또는9-", { start: 0, oneOf: ["8", "9"] }],
  ["17또는19-", { start: 0, oneOf: ["17", "19"] }],
  ["고정값 : 9 (", { start: 0, oneOf: ["9"] }],
  ["고정값 : 7, 9 (", { start: 0, oneOf: ["7", "9"] }],
  ["계좌구분1,2인경우", { start: 12, oneOf: ["1", "2"] }],
  ["계좌구분3,4,5인경우", { start: 12, oneOf: ["3", "4", "5"] }],
  ["계좌구분 901이 아닌 경우만", { start: 3, noneOf: ["901"] }],
  ["* 0으로 시작하는 계좌번호", { start: 0, oneOf: ["0"] }],
  ["* 0이외의 숫자로 시작하는 계좌번호", { start: 0, noneOf: ["0"] }],
  ["01~99", { start: 8, noneOf: ["00"] }],
  ["(00사용불가)", { start: 8, noneOf: ["00"] }],
];

/** A merged cell that gives a row to one institution or another by digits of the number. */
const DIVIDING_CELL =
  /^계좌번호([\d,]+)번째자리가([\d,~]+)인경우(\d{3})\(.+\)를SET하고,이외의경우(\d{3})\(.+\)SET$/;

/** One reading of a row: whose format it is, under which condition and without which service. */
interface RowCase {
  readonly institutionId: string;
  readonly conditions: readonly DigitCondition[];
  readonly unavailable?: CmsService;
}

/** Groupings used on bankbooks and in apps instead of the printed boxes, and two misprints. */
const TEMPLATE_INSTEAD_OF_PRINT: Readonly<Record<string, string>> = {
  "shinhan SSS-XXXXXXXX-X": "SSS-XXX-XXXXXX",
  "nh SSS-XXXX-XXXX-X-X": "SSS-XXXX-XXXX-XX",
  "nh-coop SSS-XXXX-XXXX-X-X": "SSS-XXXX-XXXX-XX",
  "hana XXX-XXXXXXXXX-SS": "XXX-XXXXXX-XXXSS",
  "toss SSS-XXXXXXXX-X": "SSSX-XXXX-XXXX",
  "toss XX-XXXXXXXXXX": "XXXX-XXXX-XXXX",
  // p.15 draws 13 boxes for 일련번호(14), p.16 one box for 일련번호(2).
  "mirae-asset XXXXXXXXXXXXX 일련번호(14)": "XXXXXXXXXXXXXX",
  "kyobo-sec XXXX-XXXX-X-X 일련번호(4)-일련번호(4)-검증번호-일련번호(2)": "XXXX-XXXX-X-XX",
};

/** Reads a printed row as the registry patterns it stands for, one per subject code. */
export function readRow(row: KftcRow): readonly PrintedFormat[] {
  return readCases(row).flatMap(({ institutionId, conditions, unavailable }) => {
    const subjects = readSubjects(row, institutionId);
    const template = readTemplate(row, institutionId, subjects[0]?.code.length ?? 0);
    const servicesOf = (code: string | null): AccountPattern["services"] =>
      cmsServices(...readServices(row, code).filter((service) => service !== unavailable));

    if (subjects.length === 0) {
      return [{ institutionId, pattern: { template, conditions, services: servicesOf(null) } }];
    }
    return subjects.map(({ code, category, label }) => ({
      institutionId,
      pattern: {
        template,
        conditions,
        services: servicesOf(code),
        subjects: [{ category, codes: [code], label }],
      },
    }));
  });
}

function readCases(row: KftcRow): readonly RowCase[] {
  if (row.codes["*"] !== undefined) {
    return readDividedRow(row, row.codes["*"]);
  }

  const text = [row.fields, row.remark, row.footnote, ...Object.values(row.codes)].join("\n");
  const conditions = FIXED_DIGITS.flatMap(([words, condition]) =>
    text.includes(words) ? [condition] : [],
  );
  const cases = printedCodes(row).map((code) => ({ institutionId: toId(code), conditions }));

  const [, savingsBanks] = /^부가서비스 불가능 저축은행 (.*)$/.exec(row.remark ?? "") ?? [];
  if (savingsBanks === undefined) {
    return cases;
  }
  const codes = savingsBanks.match(/\d{3}/g) ?? [];
  return cases.flatMap((common) => [
    { ...common, conditions: [{ start: 0, noneOf: codes }] },
    { ...common, conditions: [{ start: 0, oneOf: codes }], unavailable: "additionalServices" },
  ]);
}

function readDividedRow(row: KftcRow, cell: string): readonly RowCase[] {
  const [, positions = "", codes = "", listed = "", others = ""] = DIVIDING_CELL.exec(cell) ?? [];
  if (positions === "") {
    throw new Error(`이 칸을 읽는 법을 DIVIDING_CELL 에 적어야 합니다: ${cell}`);
  }
  const start = Number.parseInt(positions, 10) - 1;
  const ofListed = {
    institutionId: toId(listed),
    conditions: [{ start, oneOf: readCodes(codes) }],
  };
  const ofOthers = {
    institutionId: toId(others),
    conditions: [{ start, noneOf: readCodes(codes) }],
  };

  // Two 12-digit rows share one cell. 업무구분 is the digit that marks the cooperatives.
  if (row.digits === 12) {
    return [row.fields?.startsWith("업무구분") ? ofListed : ofOthers];
  }
  return [ofOthers, ofListed];
}

function toId(code: string): string {
  const institution = getInstitution(code);
  if (institution === null) {
    throw new Error(`등록되지 않은 기관 코드입니다: ${code}`);
  }
  return institution.id;
}

/** Every subject code of a row. A code printed in two columns belongs to the first. */
function readSubjects(row: KftcRow, institutionId: string): readonly PrintedSubject[] {
  if (row.remark?.includes("과목코드 삭제") || row.codes["*"] !== undefined) {
    return [];
  }

  const cells = Object.entries(row.codes) as [KftcCodeColumn, string][];
  const inColumns = cells.flatMap(([column, cell]) =>
    (
      WORDED_CELLS[cell] ?? [{ category: CATEGORY_OF_COLUMN[column], codes: readCodes(cell) }]
    ).flatMap(({ category, codes, label }) =>
      expandCodes(codes).map((code): PrintedSubject => ({ code, category, label })),
    ),
  );
  const length = inColumns[0]?.code.length;
  const inRemark = readDepositOnlyProducts(row).filter(({ code }) => code.length === length);
  // 씨티 prints its virtual-account codes 91 and 92 in the service columns only.
  const inServices = (row.services[0].match(/\d+/g) ?? []).map((code): PrintedSubject => ({
    code,
    category: "other",
    label: "가상계좌",
  }));

  const byCode = new Map<string, PrintedSubject>();
  for (const subject of [...inColumns, ...inRemark, ...inServices]) {
    const named = { ...subject, ...NAMED_IN_HISTORY[`${institutionId} ${subject.code}`] };
    byCode.set(subject.code, byCode.get(subject.code) ?? named);
  }
  return [...byCode.values()];
}

/** Codes of a cell such as `"01,60~69"`; a date like `('10.12.27)` after them is dropped. */
function readCodes(cell: string): readonly string[] {
  const codes = cell.replace(/\('\d\d[^)]*\)$/, "");
  if (!/^[\d,~]+$/.test(codes)) {
    throw new Error(`이 칸을 읽는 법을 WORDED_CELLS 에 적어야 합니다: ${cell}`);
  }
  return codes.split(",").filter(Boolean);
}

/** Products in a remark such as `"입금만 가능한 계좌 정기적금: 15,810 …"` and their codes. */
function readDepositOnlyProducts(row: KftcRow): readonly PrintedSubject[] {
  const [, products = ""] = /^입금만 가능(?:한 계좌|과목) ([^(].*)$/.exec(row.remark ?? "") ?? [];
  return [...products.matchAll(/([가-힣]+)(?:: |\()([\d,~]+)/g)].flatMap(
    ([, label = "", codes = ""]) =>
      expandCodes(readCodes(codes)).map((code) => ({
        code,
        category: categoryOfProduct(label),
        label,
      })),
  );
}

/** …저축 is savings, …신탁 a trust, and …적금 and …부금 instalment savings. */
function categoryOfProduct(name: string): SubjectCategory {
  if (name.endsWith("저축")) {
    return "savings";
  }
  return name.includes("신탁") ? "trust" : "installment";
}

/** Codes that only take deposits although the 출금이체 column is ○. */
function readDepositOnlyCodes(row: KftcRow): readonly string[] {
  if (row.remark === "입금만 가능과목 (적금, 신탁)") {
    const groups = WORDED_CELLS[row.codes.기타 ?? ""] ?? NO_CODES;
    return expandCodes(groups.flatMap(({ codes }) => codes));
  }
  const [, listed = ""] = /^입금만가능과목: 적금 등 \((.*)\)$/.exec(row.remark ?? "") ?? [];
  const [, last = ""] = /,(\d+)\(입금만가능\)$/.exec(row.codes.기타 ?? "") ?? [];
  return [
    ...readDepositOnlyProducts(row).map(({ code }) => code),
    ...listed.split(","),
    last,
  ].filter(Boolean);
}

/** Services open to a code, after the exceptions printed in the cells and the remark. */
function readServices(row: KftcRow, code: string | null): readonly CmsService[] {
  const isDepositOnly = code !== null && readDepositOnlyCodes(row).includes(code);
  return SERVICE_COLUMNS.filter((service, index) => {
    const cell = row.services[index] ?? "";
    const [, codes = "", word] = /\(([\d,~]+)(.*)\)$/.exec(cell) ?? [];
    if (cell.startsWith("×") || (service === "directDebit" && isDepositOnly)) {
      return false;
    }
    if (codes === "") {
      return true;
    }

    const isListed = code !== null && expandCodes(readCodes(codes)).includes(code);
    switch (word) {
      case "불가":
        return !isListed;
      case "포함":
        return true;
      case "":
        return isListed;
      default:
        throw new Error(`서비스 칸을 읽는 법이 없습니다: ${cell}`);
    }
  });
}

/** The printed boxes as a template, with `S` where the 과목 field stands. */
function readTemplate(row: KftcRow, institutionId: string, subjectLength: number): string {
  const start = subjectLength === 0 ? 0 : readSubjectStart(row);
  const layout = Array.from({ length: row.digits }, (_, index) =>
    start <= index && index < start + subjectLength ? "S" : "X",
  ).join("");

  const ends = toGroupEnds(printedGroups(row));
  const printed = ends.map((end, index) => layout.slice(ends[index - 1] ?? 0, end)).join("-");
  return (
    TEMPLATE_INSTEAD_OF_PRINT[`${institutionId} ${printed} ${row.fields}`] ??
    TEMPLATE_INSTEAD_OF_PRINT[`${institutionId} ${printed}`] ??
    printed
  );
}

/** Position of the 과목 field, adding up the fields printed before it. */
function readSubjectStart(row: KftcRow): number {
  const [before = ""] = (row.fields ?? "").split(/과목|상품번호/);
  const boxes = row.boxes.match(/\[\w\]|\d+/g) ?? [];
  const boxEnds = toGroupEnds(boxes.map((box) => (box.startsWith("[") ? 1 : Number(box))));

  return before
    .split("-")
    .filter(Boolean)
    .reduce((position, field) => {
      const [, printedLength] = /\((\d+)\)$/.exec(field) ?? [];
      const [, fixedDigits] = /^"(\d+)"$/.exec(field) ?? [];
      const nextBoxEnd = boxEnds.find((end) => end > position) ?? position;
      if (fixedDigits !== undefined) {
        return position + fixedDigits.length;
      }
      return printedLength === undefined ? nextBoxEnd : position + Number(printedLength);
    }, 0);
}

const toGroupEnds = (sizes: readonly number[]): readonly number[] =>
  sizes.map((_, index) => sizes.slice(0, index + 1).reduce((sum, size) => sum + size, 0));
