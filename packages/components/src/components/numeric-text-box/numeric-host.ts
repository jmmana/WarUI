import type { WarNumericTextBox } from './war-numeric-text-box.js';
import type { PropertyValues } from 'lit';
import { Repeater } from './numeric-repeat.js';
import type { NumericStats } from './numeric-types.js';

/** Private and protected members of WarNumericTextBox used by the split modules. */
export interface NumericTextBoxInternals {
  asyncError: string;
  recent: number[];
  shown: number | null;
  hovered: boolean;
  draft: string | null;
  notice: string;
  badInput: boolean;
  internals: ElementInternals | undefined;
  initialValue: number | null;
  formDisabled: boolean;
  keepDraft: boolean;
  timer: number | undefined;
  asyncTimer: number | undefined;
  asyncRun: number;
  features: Promise<void> | undefined;
  expression: ((source: string, variables?: Readonly<Record<string, number>>) => number | null) | undefined;
  unlink: (() => void) | undefined;
  frame: number;
  renderStart: number;
  perfStats: { renders: number; last: number; over: number; };
  events: { name: string; detail: unknown; }[];
  stopSize: (() => void) | undefined;
  paused: boolean;
  queued: { value: number | null; } | undefined;
  destroyed: boolean;
  errorQueued: string;
  appliedTokens: Set<string>;
  stopMedia: (() => void)[];
  log: { from: number | null; to: number | null; at: number; }[];
  unformula: (() => void) | undefined;
  formulaKey: string;
  unpair: (() => void) | undefined;
  paired: Element | null;
  counts: NumericStats;
  linked: Element | null;
  repeater: Repeater;
  past: (number | null)[];
  future: (number | null)[];
  willUpdate(changed: PropertyValues): void;
  now(): number;
  updateShownValue(from: number | null | undefined, to: number | null): void;
  linkMessage(): string;
  getSuggestions(): number[];
  firstUpdated(): void;
  readonly stateName: string;
  updated(): void;
  guard<T>(run: () => T, fallback: T): T;
  customMessage(): string;
  validationMessage(): string;
  warningMessage(): string;
  applyPairValue(): void;
  formatConverted(): string;
  separators(): { decimal: string; group: string };
  limit(value: number): number;
  editText(value: number | null): string;
  change(value: number | null, history?: boolean): void;
  commit(): void;
  handlePaste: (event: ClipboardEvent) => void;
  handleKey: (event: KeyboardEvent) => void;
  spinner(direction: 1 | -1): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
emit<T = unknown>(name: string, detail?: T): boolean;
}

/** WarNumericTextBox as the split modules see it: public members plus NumericTextBoxInternals. */
export type NumericTextBoxHost = Pick<WarNumericTextBox, keyof WarNumericTextBox> & NumericTextBoxInternals;

/** Gives the split modules typed access to the element's private members. */
export function getNumericTextBoxHost(element: object): NumericTextBoxHost {
  return element as unknown as NumericTextBoxHost;
}
