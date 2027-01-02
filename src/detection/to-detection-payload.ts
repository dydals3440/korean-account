import type { DetectionPayload, DetectionResult, Institution } from "../types";

/**
 * Returns the JSON form of a detection result: the same fields, with the institution reduced to
 * its id.
 *
 * Use it to send a detection to your server or to store it. The `detectionSchema` of every
 * validation adapter checks this shape.
 *
 * @typeParam TInstitution - Institution type of the result; narrows `institutionId`.
 * @param result - Result of `detect`, `detectBest` or your own detector.
 * @returns A new plain object.
 * @example
 * const best = detectBest("3333-12-3456789");
 * const payload = best && toDetectionPayload(best);
 * payload?.institutionId; // => "kakao"
 * payload?.subject; // => { code: "3333", category: "ordinary", label: "입출금통장" }
 */
export function toDetectionPayload<TInstitution extends Institution>({
  institution,
  subject,
  services,
  ...detection
}: DetectionResult<TInstitution>): DetectionPayload<TInstitution["id"]> {
  return {
    institutionId: institution.id,
    ...detection,
    ...(subject && { subject: { ...subject } }),
    services: { ...services },
  };
}
