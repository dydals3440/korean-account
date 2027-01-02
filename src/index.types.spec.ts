import { expectTypeOf, test } from "vitest";

import type {
  AccountKind,
  AccountPattern,
  CmsService,
  CmsServices,
  Confidence,
  DetectBestOptions,
  Detection,
  DetectionPayload,
  DetectionResult,
  DetectOptions,
  Detector,
  DigitCondition,
  Institution,
  InstitutionCategory,
  InstitutionCode,
  InstitutionId,
  InstitutionIdInput,
  RegisteredInstitution,
  Subject,
  SubjectCategory,
  SubjectGroup,
} from ".";

/** Removing or renaming a public type breaks the compilation of this list. */
type PublicTypes = [
  AccountKind,
  AccountPattern,
  CmsService,
  CmsServices,
  Confidence,
  DetectBestOptions,
  Detection,
  DetectionPayload,
  DetectionResult,
  DetectOptions,
  Detector,
  DigitCondition,
  Institution,
  InstitutionCategory,
  InstitutionCode,
  InstitutionId,
  InstitutionIdInput,
  RegisteredInstitution,
  Subject,
  SubjectCategory,
  SubjectGroup,
];

test("공개 타입은 21개다", () => {
  expectTypeOf<PublicTypes["length"]>().toEqualTypeOf<21>();
});

test("기관 ID 와 코드는 리터럴 유니온이다", () => {
  expectTypeOf<Extract<InstitutionId, "shinhan" | "no-such-bank">>().toEqualTypeOf<"shinhan">();
  expectTypeOf<Extract<InstitutionCode, "088" | "000">>().toEqualTypeOf<"088">();
});
