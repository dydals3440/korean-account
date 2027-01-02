import { accountKindLabels, subjectCategoryLabels } from "../../labels";
import type {
  AccountPattern,
  CmsServices,
  DigitCondition,
  Institution,
  SubjectGroup,
} from "../../types";
import { banks } from "../banks";
import { institutions } from "../institutions";
import { nonBanks } from "../non-banks";
import { securities } from "../securities";
import { readRow } from "./kftc-reading.fixtures";
import { KFTC_EDITION, type KftcRow, kftcRows } from "./kftc-table.fixtures";

const INTRO = `<!-- pnpm vitest run src/registry/kftc -u 로 만듭니다. 직접 고치지 마세요. -->

# 지원 기관

금융결제원 「[${KFTC_EDITION.title}](${KFTC_EDITION.url})」 ${KFTC_EDITION.date} 판의 번호 체계입니다. 등록 데이터에서 자동으로 만들며, 원문과 다른 점은 [데이터 출처](./data-source.md)에 적었습니다.

## 표 읽는 법

- **형식**: \`S\`는 과목 코드, \`X\`는 나머지 숫자입니다. 하이픈 위치는 \`formatted\`와 같습니다.
- **정해진 숫자**: 과목 코드 말고도 값이 정해진 자리입니다. 자리는 1부터 셉니다.
- **서비스**: 가상계좌 발급 · 출금이체 · 입금이체 · 부가서비스 순서입니다.`;

/** Renders `docs/institutions.md` from the registry and the remarks of the KFTC table. */
export function renderInstitutionsDoc(): string {
  return `${[
    INTRO,
    "## 한눈에 보기",
    toTable(
      ["ID", "이름", "대표코드", "그 밖의 코드", "자리수"],
      institutions.map((institution) => [
        `[\`${institution.id}\`](#${toAnchor(institution.nameKo)})`,
        institution.nameKo,
        institution.code,
        (institution.aliasCodes ?? []).join(" · "),
        listDigitCounts(institution),
      ]),
    ),
    "## 은행",
    ...banks.flatMap((institution) => renderInstitution(institution)),
    "## 은행 외 금융기관",
    ...nonBanks.flatMap((institution) => renderInstitution(institution)),
    "## 증권사",
    ...securities.flatMap((institution) => renderInstitution(institution)),
  ].join("\n\n")}\n`;
}

function renderInstitution(institution: Institution): readonly string[] {
  const { id, code, nameKo, patterns } = institution;
  const rows = kftcRows.filter((row) =>
    readRow(row).some(({ institutionId }) => institutionId === id),
  );
  const pages = [...new Set(rows.map(({ page }) => page))];
  const source = pages.length === 0 ? "코드표 p.22" : `p.${pages.join(" · ")}`;
  const heading = [`### ${nameKo}`, `\`${id}\` · 대표코드 ${code} · ${source}`];
  if (patterns.length === 0) {
    return [...heading, "고객 계좌를 발급하지 않아 탐지 결과에 나오지 않습니다."];
  }

  const remarks = listRemarks(rows);
  return [
    ...heading,
    toTable(["형식", "종류", "정해진 숫자", "과목 코드", "서비스"], patterns.map(toCells)),
    ...(remarks.length === 0 ? [] : [`원문 비고\n\n${remarks.join("\n")}`]),
  ];
}

function toCells(pattern: AccountPattern): readonly string[] {
  return [
    `\`${pattern.template}\``,
    accountKindLabels[pattern.kind],
    (pattern.conditions ?? []).map(describeCondition).join("<br>"),
    (pattern.subjects ?? []).map(describeSubjects).join("<br>"),
    describeServices(pattern.services),
  ];
}

function describeCondition({ start, oneOf, noneOf }: DigitCondition): string {
  const codes = oneOf ?? noneOf ?? [];
  const length = codes[0]?.split("~")[0]?.length ?? 1;
  const position = length === 1 ? `${start + 1}번째` : `${start + 1}–${start + length}번째`;
  return `${position} ${codes.map(toRange).join(" · ")}${oneOf === undefined ? " 제외" : ""}`;
}

function describeSubjects({ category, codes, label }: SubjectGroup): string {
  return `${label ?? subjectCategoryLabels[category]} ${codes.map(toRange).join(" · ")}`;
}

/** GitHub reads two `~` in a cell as strikethrough. */
const toRange = (code: string): string => code.replace("~", "–");

function describeServices(services: CmsServices): string {
  return Object.values(services)
    .map((isAvailable) => (isAvailable ? "○" : "×"))
    .join("");
}

/** Remarks as printed, with the digit counts they stand next to. */
function listRemarks(rows: readonly KftcRow[]): readonly string[] {
  const digitsByRemark = new Map<string, Set<number>>();
  for (const { digits, remark, footnote } of rows) {
    for (const text of [remark, footnote?.replace(/^[*※] /, "")]) {
      if (text !== undefined) {
        digitsByRemark.set(text, (digitsByRemark.get(text) ?? new Set()).add(digits));
      }
    }
  }
  return [...digitsByRemark].map(
    ([remark, digits]) => `- ${[...digits].join(" · ")}자리: ${remark.replaceAll("~", "–")}`,
  );
}

function listDigitCounts({ patterns }: Institution): string {
  const counts = patterns.map(({ template }) => template.replaceAll("-", "").length);
  return [...new Set(counts)].toSorted((a, b) => a - b).join(" · ") || "없음";
}

const toAnchor = (heading: string): string => heading.toLowerCase().replaceAll(" ", "-");

function toTable(header: readonly string[], rows: readonly (readonly string[])[]): string {
  return [header, header.map(() => "---"), ...rows]
    .map((cells) => `| ${cells.join(" | ")} |`)
    .join("\n");
}
