import { expect, test } from "vitest";

import { renderInstitutionsDoc } from "./institutions-doc.fixtures";

test("docs/institutions.md 는 등록 데이터로 만든 내용과 같다 (-u 로 다시 만든다)", async () => {
  // When
  const document = renderInstitutionsDoc();

  // Then
  await expect(document).toMatchFileSnapshot("../../../docs/institutions.md");
});
