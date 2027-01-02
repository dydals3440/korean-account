/**
 * KFTC table p.3: digits that assign a Suhyup number to the cooperatives (030). Any other
 * number belongs to Suhyup Bank (007).
 */
export const SUHYUP_COOP_CODES = {
  /** Digits 4–5 of an 11-digit number. */
  elevenDigits: ["43~45", "47", "49", "59", "61~64", "66~68", "74", "75", "78", "81~85", "93"],
  /** First digit of a 12-digit number. */
  twelveDigits: ["2", "7", "9"],
  /** First three digits of a 14-digit number. */
  fourteenDigits: ["493", "481~489"],
} as const;
