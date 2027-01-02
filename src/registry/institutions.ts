import { banks } from "./banks";
import { nonBanks } from "./non-banks";
import { securities } from "./securities";

/**
 * Every built-in institution: banks, then non-banks and KFTC, then securities firms.
 *
 * @example Options of a bank picker
 * institutions
 *   .filter((institution) => institution.category !== "clearing")
 *   .map(({ code, nameKo }) => ({ value: code, label: nameKo }));
 */
export const institutions = [...banks, ...nonBanks, ...securities] as const;

/** Union of the built-in institutions, each with literal `id`, `code` and `category`. */
export type RegisteredInstitution = (typeof institutions)[number];

/** Union of the built-in representative CMS codes, e.g. `"004" | "088"`. */
export type InstitutionCode = RegisteredInstitution["code"];
