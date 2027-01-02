import type { CmsService, CmsServices } from "../types";

/**
 * Returns the CMS service columns of a format with the listed services available and the rest
 * not.
 *
 * @param available - Services the KFTC table marks ○, in any order.
 * @returns A record with all four services set.
 * @example
 * cmsServices("directDebit", "directCredit");
 * // => { virtualAccount: false, directDebit: true, directCredit: true, additionalServices: false }
 */
export function cmsServices(...available: readonly CmsService[]): CmsServices {
  return {
    virtualAccount: available.includes("virtualAccount"),
    directDebit: available.includes("directDebit"),
    directCredit: available.includes("directCredit"),
    additionalServices: available.includes("additionalServices"),
  };
}
