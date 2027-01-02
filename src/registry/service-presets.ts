import { cmsServices } from "../define";

/** ×○○○, the most common row of the KFTC table. */
export const REGULAR_ACCOUNT_SERVICES = cmsServices(
  "directDebit",
  "directCredit",
  "additionalServices",
);

/** ××○○: products that only take deposits, such as instalment savings and trusts. */
export const DEPOSIT_ONLY_SERVICES = cmsServices("directCredit", "additionalServices");

/** ○×○×: virtual accounts that only take deposits. */
export const VIRTUAL_DEPOSIT_SERVICES = cmsServices("virtualAccount", "directCredit");

/** ○×○○: virtual accounts that collect payments (수납전용). */
export const VIRTUAL_COLLECTION_SERVICES = cmsServices(
  "virtualAccount",
  "directCredit",
  "additionalServices",
);

/** ○○○○. */
export const EVERY_SERVICE = cmsServices(
  "virtualAccount",
  "directDebit",
  "directCredit",
  "additionalServices",
);
