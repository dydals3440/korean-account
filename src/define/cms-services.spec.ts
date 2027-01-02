import { describe, expect, test } from "vitest";

import { cmsServices } from "./cms-services";

describe("cmsServices", () => {
  test("나열한 서비스만 true 인 네 칸짜리 기록을 만든다", () => {
    // When
    const services = cmsServices("directCredit", "virtualAccount");

    // Then
    expect(services).toEqual({
      virtualAccount: true,
      directDebit: false,
      directCredit: true,
      additionalServices: false,
    });
  });

  test("아무것도 나열하지 않으면 모두 false 다", () => {
    // When
    const services = cmsServices();

    // Then
    expect(Object.values(services)).toEqual([false, false, false, false]);
  });
});
