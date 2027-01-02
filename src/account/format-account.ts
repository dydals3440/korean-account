import { normalizeAccount } from "./normalize-account";

const GROUP_SEPARATOR = "-";

/**
 * Returns an account number grouped with hyphens like the template.
 *
 * Suited to formatting while the user types: a hyphen appears only once a digit follows it, and
 * digits beyond the template are appended. Detection results already carry this as `formatted`.
 *
 * @param input - Account number; anything but digits is dropped first.
 * @param template - Groups of `X` joined by hyphens, such as a pattern's `template`.
 * @returns The grouped number, or `""` when the input has no digits.
 * @example
 * formatAccount("110123456789", "XXX-XXX-XXXXXX"); // => "110-123-456789"
 * formatAccount("1101", "XXX-XXX-XXXXXX"); // => "110-1"
 */
export function formatAccount(input: string, template: string): string {
  const digits = normalizeAccount(input);
  let formatted = "";
  let typed = 0;

  for (const slot of template) {
    if (typed === digits.length) {
      break;
    }
    if (slot === GROUP_SEPARATOR) {
      formatted += GROUP_SEPARATOR;
    } else {
      formatted += digits.charAt(typed);
      typed += 1;
    }
  }

  return formatted + digits.slice(typed);
}
