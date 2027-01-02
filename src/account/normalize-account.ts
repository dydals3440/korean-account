const NON_DIGIT = /[^0-9]/g;
const FULLWIDTH_DIGIT = /[\uFF10-\uFF19]/g;
const FULLWIDTH_TO_ASCII_OFFSET = 0xfee0;

const toAsciiDigit = (digit: string): string =>
  String.fromCharCode(digit.charCodeAt(0) - FULLWIDTH_TO_ASCII_OFFSET);

/**
 * Returns only the digits of an account number.
 *
 * Full-width digits (０–９) become ASCII, leading zeros are kept, and the length is not checked.
 * Every detection function applies this to its input; call it yourself before storing a number.
 *
 * @param input - Account number as typed or pasted. A non-string value from untyped code gives
 *   `""`.
 * @returns The digits, or `""` when there are none.
 * @example
 * normalizeAccount("110-123-456789"); // => "110123456789"
 * normalizeAccount("신한 １１０ 123"); // => "110123"
 */
export function normalizeAccount(input: string): string {
  if (typeof input !== "string") {
    return "";
  }
  return input.replace(FULLWIDTH_DIGIT, toAsciiDigit).replace(NON_DIGIT, "");
}
