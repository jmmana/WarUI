import type { WarRadioGroup } from './war-radio-group.js';
import type { PropertyValues, TemplateResult } from 'lit';
import { formatMessage } from './logic.js';
import type { WarRadioGroupCause, WarRadioGroupOption } from './types.js';

/** Private and protected members of WarRadioGroup used by the split modules. */
export interface RadioGroupInternals {
  query: string;
  pending: string | undefined;
  tip: string;
  announcement: string;
  collapsed: ReadonlySet<string>;
  scrollStart: number;
  asyncError: string;
  panel: string;
  observer: MutationObserver | undefined;
  past: string[];
  stats: { focus: number; select: number; search: number; };
  eventLog: { type: string; value: string; at: number; }[];
  isTouched: boolean;
  submitted: boolean;
  typed: string;
  typedAt: number;
  active: string;
  request: AbortController | undefined;
  linked: Element[];
  lastValues: string[] | undefined;
  paused: boolean;
  unwatch: (() => void) | undefined;
  readonly effectiveLocale: string | undefined;
  text(key: Parameters<typeof formatMessage>[0], values?: Record<string, string | number>): string;
  childOptions(): WarRadioGroupOption[];
  readonly items: readonly WarRadioGroupOption[];
  readonly visible: readonly WarRadioGroupOption[];
  isOff(item: WarRadioGroupOption): boolean;
  readonly selected: WarRadioGroupOption | undefined;
  labelOf(item: WarRadioGroupOption | undefined): string;
  peer(id: string): WarRadioGroup | undefined;
  followLinks(): void;
  runAsyncValidator(): Promise<void>;
  log(type: string): void;
  interact(kind: 'focus' | 'select' | 'search'): void;
  say(message: string): void;
  commit(value: string, cause: WarRadioGroupCause): boolean;
  choose(value: string): void;
  apply(value: string): void;
  save(value: string, previous: string): Promise<void>;
  forget(): void;
  inputs(): HTMLInputElement[];
  moveTo(item: WarRadioGroupOption): void;
  gridColumns(): number;
  handleKey(event: KeyboardEvent): void;
  shouldUpdate(): boolean;
  willUpdate(changed: PropertyValues): void;
  firstUpdated(): void;
  priceText(item: WarRadioGroupOption): string;
  facts(item: WarRadioGroupOption): string[];
  content(item: WarRadioGroupOption, index: number, checked: boolean): unknown;
  renderOption(item: WarRadioGroupOption, index: number, tabStop: WarRadioGroupOption | undefined, count: number): TemplateResult;
  renderList(): unknown;
  renderExtras(): unknown;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
internals: ElementInternals;
effectivelyDisabled: boolean;
emit<T = unknown>(name: string, detail?: T): boolean;
setValidity(flags?: ValidityStateFlags, message?: string, anchor?: HTMLElement): void;
feature<T>(name: string): T | undefined;
renderFeature(name: string, ...args: unknown[]): unknown;
}

/** WarRadioGroup as the split modules see it: public members plus RadioGroupInternals. */
export type RadioGroupHost = Pick<WarRadioGroup, keyof WarRadioGroup> & RadioGroupInternals;

/** Gives the split modules typed access to the element's private members. */
export function getRadioGroupHost(element: object): RadioGroupHost {
  return element as unknown as RadioGroupHost;
}

/** Views a RadioGroupHost as WarRadioGroup for feature controller calls. */
export function asRadioGroup(host: RadioGroupHost): WarRadioGroup {
  return host as unknown as WarRadioGroup;
}
