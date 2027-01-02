import type { Institution } from "../types";
import type { InstitutionId } from "./institution-ids";
import { type InstitutionCode, institutions, type RegisteredInstitution } from "./institutions";

const institutionByKey = new Map<string, Institution>(
  institutions.flatMap((institution) =>
    [institution.id, institution.code, ...(institution.aliasCodes ?? [])].map(
      (key) => [key, institution] as const,
    ),
  ),
);

/**
 * Returns the built-in institution with the given id or CMS participant code.
 *
 * Codes include those of merged banks: `"021"` (조흥은행) finds Shinhan Bank. A literal id or
 * representative code narrows the result and drops `null`.
 *
 * @param idOrCode - Institution id such as `"shinhan"`, or a three-digit code such as `"088"`.
 * @returns The institution, or `null` when the value is unknown.
 * @example
 * getInstitution("shinhan").nameKo; // => "신한은행"
 * getInstitution("088").id; // => "shinhan"
 * getInstitution("021")?.id; // => "shinhan"
 * getInstitution("no-such-bank"); // => null
 * @see {@link institutions} to list or filter every institution.
 */
export function getInstitution<TId extends InstitutionId>(
  idOrCode: TId,
): Extract<RegisteredInstitution, { id: TId }>;
export function getInstitution<TCode extends InstitutionCode>(
  idOrCode: TCode,
): Extract<RegisteredInstitution, { code: TCode }>;
export function getInstitution(idOrCode: string): Institution | null;
export function getInstitution(idOrCode: string): Institution | null {
  return institutionByKey.get(idOrCode) ?? null;
}
