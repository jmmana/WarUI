import type { WarMaskedInput } from './war-masked-input.js';
import type { PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { MaskSlot, MaskState } from './mask-engine.js';
import type { WarMaskedInputPreset, WarMaskedInputPresetContext } from './mask-presets.js';
import type { WarMaskedInputState, WarMaskedInputStorage } from './masked-input-types.js';

/** Private and protected members of WarMaskedInput used by the split modules. */
export interface MaskedInputInternals {
  spoken: string;
  seconds: number;
  i18n: LocalizeController;
  lastEdit: number;
  stepping: boolean;
  lastState: WarMaskedInputState;
  log: string[];
  stats: { focus: number; blur: number; complete: number; reject: number; };
  change: string;
  failure: string;
  revealTimer: number | undefined;
  lockTimer: number | undefined;
  feedbackTimer: number | undefined;
  committedText: string;
  restored: boolean;
  wired: boolean;
  pseudo(text: string): string;
  formattedDate(): string;
  readonly spec: WarMaskedInputPreset | undefined;
  readonly context: WarMaskedInputPresetContext;
  readonly now: number;
  guard<T>(run: () => T, fallback: T): T;
  readonly maskOptions: { definitions: { [x: string]: RegExp | import("./mask-engine.js").WarMaskedInputClass; }; blocks: { [x: string]: import("./mask-engine.js").WarMaskedInputBlock; }; };
  slotsFor(text?: unknown): MaskSlot[];
  run(text: string, caret?: unknown): MaskState;
  clean(text: string): string;
  readonly rewrites: boolean;
  readonly maskHint: string | undefined;
  readonly shownText: string;
  shape(input: HTMLInputElement): string;
  reject(rejected: number): void;
  write(next: string): void;
  readonly formValue: string;
  serialise(typed: unknown): string;
  step(redo: boolean): void;
  readonly storage: WarMaskedInputStorage | undefined;
  saveDraft(): void;
  restoreDraft(): void;
  trackEdit(value: string): void;
  neighbour(offset: number): WarMaskedInput | undefined;
  feed(input: HTMLInputElement): void;
  onKey(event: KeyboardEvent): void;
  deleteBack(input: HTMLInputElement, start: number, group: boolean): boolean;
  stepGroup(input: HTMLInputElement, caret: number, delta: number): boolean;
  onPaste(event: ClipboardEvent): void;
  onCopy(event: ClipboardEvent): void;
  readonly locked: boolean;
  tick: () => void;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  place(input: HTMLInputElement): void;
  renderExtras(): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
composing: boolean;
history: string[];
}

/** WarMaskedInput as the split modules see it: public members plus MaskedInputInternals. */
export type MaskedInputHost = Pick<WarMaskedInput, keyof WarMaskedInput> & MaskedInputInternals;

/** Gives the split modules typed access to the element's private members. */
export function getMaskedInputHost(element: object): MaskedInputHost {
  return element as unknown as MaskedInputHost;
}
