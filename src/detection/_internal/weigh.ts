import type { AccountKind, Institution, InstitutionCategory } from "../../types";
import type { PatternMatch } from "./match-pattern";

// The numbers below are estimates, not KFTC data. Doubling or halving them hardly changes the
// results, because every matching digit counts ten times as much.

const DEFAULT_USER_BASE_MILLIONS = 1;

/** How often accounts of a category receive transfers, compared with banks. */
const CATEGORY_FACTOR: Readonly<Record<InstitutionCategory, number>> = {
  bank: 1,
  "non-bank": 0.6,
  securities: 0.25,
  clearing: 0,
};

/** Virtual, deposit-only and lifetime accounts and those from before a merger are less common. */
const SPECIAL_KIND_FACTOR = 0.25;
const REGULAR_KINDS: readonly AccountKind[] = ["new", "old"];

/** An account with a subject code missing from the KFTC table is possible but rare. */
const UNLISTED_SUBJECT_FACTOR = 0.01;

/**
 * How common accounts of one format are, before looking at the number.
 *
 * @throws {TypeError} When `userBaseMillions` is not a finite number of at least 0.
 */
export function weighFormat(institution: Institution, kind: AccountKind): number {
  const users = institution.userBaseMillions ?? DEFAULT_USER_BASE_MILLIONS;
  if (!Number.isFinite(users) || users < 0) {
    throw new TypeError(
      `korean-account: userBaseMillions of ${institution.id} must be a finite number >= 0 (received ${users})`,
    );
  }
  const kindFactor = REGULAR_KINDS.includes(kind) ? 1 : SPECIAL_KIND_FACTOR;
  return users * CATEGORY_FACTOR[institution.category] * kindFactor;
}

/** How strongly the number speaks for a format: a digit agrees by chance one time in ten. */
export function weighMatch({ matchedDigits, hasUnlistedSubject }: PatternMatch): number {
  return hasUnlistedSubject ? UNLISTED_SUBJECT_FACTOR : 10 ** matchedDigits;
}
