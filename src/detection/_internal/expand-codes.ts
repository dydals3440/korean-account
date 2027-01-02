const CODE_SYNTAX = /^(\d+)(?:~(\d+))?$/;

/**
 * Expands `~` ranges: `["01", "60~62"]` becomes `["01", "60", "61", "62"]`.
 *
 * @throws {TypeError} When an entry is neither a code nor an ascending range of equal length.
 */
export function expandCodes(codes: readonly string[]): readonly string[] {
  return codes.flatMap((entry) => {
    const [, from = "", to = from] = CODE_SYNTAX.exec(entry) ?? [];
    const size = Number(to) - Number(from) + 1;
    if (from === "" || from.length !== to.length || size < 1) {
      throw new TypeError(
        `korean-account: code must be digits or an ascending range (received ${entry})`,
      );
    }
    return Array.from({ length: size }, (_, index) =>
      String(Number(from) + index).padStart(from.length, "0"),
    );
  });
}
