import { institutions } from "../../registry/institutions";
import { createDetector } from "../create-detector";

/** Shared by `detect` and `detectBest`, so the registry is parsed once. */
export const builtinDetector = createDetector(institutions);
