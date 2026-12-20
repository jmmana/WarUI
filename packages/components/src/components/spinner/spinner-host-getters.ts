import type { SpinnerContext, ValueFormatter } from './spinner-shared.js';
import type { WarSpinnerEscalationStep } from './spinner-control.js';
import type { LayerMode } from './spinner-types.js';

/** Private getters of WarSpinner. */
export interface SpinnerHostGetters {
  readonly formatter: ValueFormatter;
  readonly stepActive: boolean;
  readonly stepPercent: number | undefined;
  readonly progressive: boolean;
  readonly segmentCount: number;
  readonly range: { min: number; max: number; };
  readonly resolvedTransition: number;
  readonly resolvedMode: "inline" | "overlay" | "fullscreen";
  readonly layerMode: LayerMode | undefined;
  readonly hasAnchor: boolean;
  readonly resolvedPlacement: "center" | "top" | "bottom" | "start" | "end" | "top-start" | "top-end" | "bottom-start" | "bottom-end";
  readonly resolvedOutcome: "success" | "error" | undefined;
  readonly retryLimit: number;
  readonly resolvedSteps: WarSpinnerEscalationStep[];
  readonly escalationMessage: string;
  readonly cancelVisible: boolean;
  readonly announces: boolean;
  readonly usesRect: boolean;
  readonly resolvedButtonLabelMode: "keep" | "hide" | "replace";
  readonly resolvedButtonLoadingText: string;
  readonly viewRoot: ShadowRoot;
  readonly stageInfo: { stage: { name: string; label: string; }; index: number; total: number; text: string; } | undefined;
  readonly completionMessage: string;
  readonly cancelText: string;
  readonly labelText: string;
  readonly progressName: string;
  readonly statusMessages: { polite: string; assertive: string; };
  readonly hasLiveRegions: boolean;
  readonly reducedMotion: boolean;
  readonly resolvedCycleMs: number;
  readonly resolvedMessages: string[];
  readonly resolvedFrames: readonly string[];
  readonly context: SpinnerContext;
}
