import type { MessageValues } from '@warlockcode/warui-core';
import type { LocalizeController } from '../../../controllers/localize-controller.js';
import type { ProgressPart, ProgressZone } from '../progress-model.js';

/**
 * Members of WarProgressBar that stay private to applications but are shared
 * with its feature modules: `host as unknown as ProgressInternals`.
 */
export interface ProgressInternals {
  readonly localize: LocalizeController;
  readonly range: { min: number; max: number; now: number; ratio: number };
  readonly state: string;
  readonly display: string;
  readonly zone: ProgressZone | undefined;
  readonly accessibleName: string;
  readonly valueText: string;
  samples: { at: number; value: number }[];
  startedAt: number;
  clock: () => number;
  status: string;
  disabled: boolean;
  rangeStart: number | null;
  rangeEnd: number | null;
  value: number;
  steps: ProgressPart[];
  segments: ProgressPart[];
  text(key: string, values?: MessageValues): string;
  number(value: number, options?: Intl.NumberFormatOptions): string;
  at(value: number): string;
  ratioOf(value: number): number;
  delta(change: number): string;
  percent(ratio: number): number;
  notify(name: string, detail: Record<string, unknown>): void;
  reset(): void;
}
