import type { ValueFormatter } from './spinner-shared.js';

/** Private getters of WarSpinner. */
export interface SpinnerHostGetters {
  readonly formatter: ValueFormatter;
  readonly stepActive: boolean;
  readonly hasAnchor: boolean;
  readonly resolvedOutcome: "success" | "error" | undefined;
  readonly cancelVisible: boolean;
  readonly announces: boolean;
  readonly stageInfo: { stage: { name: string; label: string; }; index: number; total: number; text: string; } | undefined;
}
