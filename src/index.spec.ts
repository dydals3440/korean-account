import { expect, test } from "vitest";

import * as publicApi from ".";
import * as arktype from "./adapters/arktype";
import * as standardSchema from "./adapters/standard-schema";
import * as valibot from "./adapters/valibot";
import * as yup from "./adapters/yup";
import * as zod from "./adapters/zod";

// An export may be added here in a minor release, but never renamed or removed.

test("korean-account 의 함수", () => {
  // When
  const functions = Object.entries(publicApi)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name);

  // Then
  expect(functions.toSorted()).toEqual([
    "cmsServices",
    "createDetector",
    "defineInstitution",
    "detect",
    "detectBest",
    "formatAccount",
    "getInstitution",
    "normalizeAccount",
    "toDetectionPayload",
  ]);
});

test("korean-account 의 상수와 기관", () => {
  // When
  const constants = Object.entries(publicApi)
    .filter(([, value]) => typeof value !== "function")
    .map(([name]) => name);

  // Then
  expect(constants.toSorted()).toMatchSnapshot();
});

test.each([
  ["zod", zod],
  ["valibot", valibot],
  ["yup", yup],
  ["arktype", arktype],
  ["standard-schema", standardSchema],
])("korean-account/%s 는 같은 스키마를 내보낸다", (_, adapter) => {
  // When
  const exportNames = Object.keys(adapter);

  // Then
  expect(exportNames.toSorted()).toEqual([
    "accountKindSchema",
    "accountSchema",
    "createAccountSchema",
    "createDetectionSchema",
    "createInstitutionIdSchema",
    "detectionSchema",
    "institutionIdSchema",
    "subjectCategorySchema",
  ]);
});
