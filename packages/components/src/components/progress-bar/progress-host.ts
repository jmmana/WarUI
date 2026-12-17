import type { WarProgressBar } from './war-progress-bar.js';
import { nothing, type PropertyValues } from 'lit';
import type { MessageValues } from '@warlockcode/warui-core';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { ProgressZone } from './progress-model.js';

/** Private and protected members of WarProgressBar used by the split modules. */
export interface ProgressBarInternals {
  announcement: string;
  shownValue: number;
  counted: number | null;
  localize: LocalizeController;
  form: HTMLFormElement | null;
  timers: Map<string, number>;
  samples: { at: number; value: number; }[];
  milestone: number;
  spoken: number;
  startedAt: number;
  shownAt: number;
  lastPaint: number;
  lastState: string;
  frame: number;
  renders: number;
  formData: (event: FormDataEvent) => void;
  readonly range: { min: number; max: number; now: number; ratio: number; };
  ratioOf(value: number): number;
  at(value: number): string;
  readonly state: string;
  text(key: string, values?: MessageValues): string;
  number(value: number, options?: Intl.NumberFormatOptions): string;
  percent(ratio: number): number;
  readonly failure: string;
  readonly display: string;
  readonly valueText: string;
  delta(change: number): string;
  readonly zone: ProgressZone | undefined;
  readonly store: Pick<Storage, "getItem" | "setItem" | "removeItem"> | undefined;
  restore(): void;
  later(key: string, ms: number, run: () => void): void;
  tick(): void;
  reveal(): void;
  visibility: () => void;
  notify(name: string, detail: Record<string, unknown>): void;
  scheduleUpdate(): Promise<void>;
  accept(changed: PropertyValues): void;
  count(from: number, to: number): void;
  announce(changed: PropertyValues): void;
  keydown: (event: KeyboardEvent) => void;
  pointer: (event: PointerEvent) => void;
  renderTrack(): import("lit").TemplateResult<1> | import("lit").TemplateResult<1>[] | typeof nothing;
  readonly accessibleName: string;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
emit(name: string, detail?: Record<string, unknown>): boolean;
}

/** WarProgressBar as the split modules see it: public members plus ProgressBarInternals. */
export type ProgressBarHost = Pick<WarProgressBar, keyof WarProgressBar> & ProgressBarInternals;

/** Gives the split modules typed access to the element's private members. */
export function getProgressBarHost(element: object): ProgressBarHost {
  return element as unknown as ProgressBarHost;
}
