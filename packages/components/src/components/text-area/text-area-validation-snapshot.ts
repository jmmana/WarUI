import type { WarTextAreaHighlightKind } from './text-area-helpers.js';

export interface ValidationSnapshot {
  charCount: number;
  wordCount: number;
  lineCount: number;
  ruleErrors: string[];
  visibleErrors: string[];
  warnings: string[];
  highlights: { start: number; end: number; kind: WarTextAreaHighlightKind }[];
  valueMissing: boolean;
  tooShort: boolean;
  tooLong: boolean;
  patternMismatch: boolean;
  customError: boolean;
  valid: boolean;
  nearLimit: boolean;
  atHardLimit: boolean;
  overSoftLimit: boolean;
  remainingToLimit: number | undefined;
  activeLimit: number | undefined;
}
