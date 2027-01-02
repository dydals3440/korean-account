import { readFileSync } from "node:fs";

/** The KFTC publication that the files in this folder transcribe. */
export const KFTC_EDITION = {
  title: "참가기관별 CMS 계좌번호 체계",
  date: "2026-12-07",
  url: "https://www.cmsedi.or.kr/cms/board/workdata/view/1031",
  sha256: "3cf37ec3d234d5b25f806fd27b5ae947ac3ce33cc418dab24fdfd6d0f1b3d880",
} as const;

/** 계정과목코드 columns in printed order. */
export const KFTC_CODE_COLUMNS = [
  "보통",
  "국고",
  "저축",
  "자유저축",
  "가계당좌",
  "당좌",
  "기업자유",
  "YES",
  "연계",
  "기타",
] as const;

export type KftcCodeColumn = (typeof KFTC_CODE_COLUMNS)[number];

/** One printed account format (pages 1–19). Every cell keeps the printed words and symbols. */
export interface KftcRow {
  readonly page: number;
  /** Institution cell, e.g. `"산업 (002)"`. */
  readonly name: string;
  /** Second name column, e.g. `"구계좌"` or `"(구)상업"`. */
  readonly system?: string;
  /** 계좌자리수. */
  readonly digits: number;
  /** Date or remark printed next to the digit count. */
  readonly since?: string;
  /** Box line: digits per hyphen group, printed letters and digits in brackets (`3-2-5-[C]`). */
  readonly boxes: string;
  /** Text under the boxes, e.g. `"점번호-과목-일련번호-검증번호"`. */
  readonly fields?: string;
  /** Non-empty 계정과목코드 cells; `*` is one cell merged across every column. */
  readonly codes: { readonly [TColumn in KftcCodeColumn | "*"]?: string };
  /** 가상계좌 가능여부, 출금이체, 입금이체, 부가서비스. */
  readonly services: readonly [string, string, string, string];
  /** 비고. */
  readonly remark?: string;
  /** Text printed below the row or the page. */
  readonly footnote?: string;
}

/** One participant of the code table (page 22). `code` is the representative code, in blue. */
export interface KftcParticipant {
  readonly name: string;
  readonly code: string;
  readonly codes: readonly string[];
}

const readLines = <TRow>(file: string): readonly TRow[] =>
  readFileSync(new URL(file, import.meta.url), "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as TRow);

export const kftcRows = readLines<KftcRow>("./account-formats.jsonl");

export const kftcParticipants = readLines<KftcParticipant>("./participants.jsonl");

/** CMS codes printed in the name cells, e.g. `["007", "030"]` for the shared Suhyup rows. */
export function printedCodes(row: KftcRow): readonly string[] {
  const inName = row.name.match(/(?<=\()\d{3}(?=\))/g);
  return inName ?? row.system?.match(/^\d{3}/) ?? [];
}

/** Digits per printed group; a bracketed box belongs to the group it touches. */
export function printedGroups(row: KftcRow): readonly number[] {
  return row.boxes.split("-").map((group) => {
    const marked = group.match(/\[\w\]/g)?.length ?? 0;
    return marked + Number(group.replace(/\[\w\]/g, ""));
  });
}
