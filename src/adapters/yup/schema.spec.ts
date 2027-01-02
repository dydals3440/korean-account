import { describe, expect, test } from "vitest";
import { type Schema, ValidationError } from "yup";

import { describeAdapterContract } from "../contract.fixtures";
import {
  accountKindSchema,
  accountSchema,
  createAccountSchema,
  createDetectionSchema,
  createInstitutionIdSchema,
  detectionSchema,
  institutionIdSchema,
  subjectCategorySchema,
} from "./schema";

describeAdapterContract<Schema<unknown>>("yup", {
  schemas: {
    account: accountSchema,
    institutionId: institutionIdSchema,
    accountKind: accountKindSchema,
    subjectCategory: subjectCategorySchema,
    detection: detectionSchema,
  },
  createAccountSchema,
  createInstitutionIdSchema,
  createDetectionSchema,
  output: (schema, value) => schema.validateSync(value),
  firstIssue: (schema, value) => {
    try {
      schema.validateSync(value, { strict: true });
      return null;
    } catch (error) {
      if (error instanceof ValidationError) return error.message;
      throw error;
    }
  },
});

describe("yup 캐스팅 함정", () => {
  test("숫자 입력은 문자열로 캐스트되지 않는다", () => {
    // Given
    const input = 1101234567;

    // When
    const isValid = accountSchema.isValidSync(input);

    // Then
    expect(isValid).toBe(false);
  });

  test("subject 를 생략한 payload 를 cast 해도 빈 객체가 생기지 않는다", () => {
    // Given
    const payload = {
      institutionId: "shinhan",
      kind: "new",
      services: {
        virtualAccount: false,
        directDebit: true,
        directCredit: true,
        additionalServices: true,
      },
      formatted: "110-123-456789",
      matchedDigits: 3,
      share: 0.67,
      confidence: "medium",
    };

    // When
    const cast = detectionSchema.cast(payload);

    // Then
    expect(cast.subject).toBeUndefined();
  });
});
