import type { WarElement } from '../../base/war-element.js';
import type { WarSwitch } from './war-switch.js';
import type { PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { SwitchModel, WarSwitchState } from './switch-state.js';
import type { WarSwitchAdapter } from './switch-adapters.js';
import type { WarSwitchCause, WarSwitchChangeDetail } from './switch-types.js';

/** Private and protected members of WarSwitch used by the split modules. */
export interface SwitchInternals {
  partsShown: boolean;
  errorState: string;
  tooltipOpen: boolean;
  formDisabled: boolean;
  shown: boolean;
  pending: (SwitchModel & { cause: WarSwitchCause; }) | undefined;
  announcement: string;
  i18n: LocalizeController;
  restoring: boolean;
  readonly model: SwitchModel;
  readonly button: HTMLButtonElement | null;
  mapped(state: WarSwitchState): unknown;
  members(): WarSwitch[];
  recordChange(from: WarSwitchState, cause: WarSwitchCause): void;
  applyPattern(): void;
  lazyHidden(): boolean;
  printText(): string;
  differsFromDefault(): boolean;
  dependencyOff(): boolean;
  editable(): WarSwitch[];
  bulkSet(targets: WarSwitch[], value: (m: WarSwitch) => boolean): void;
  verify(info: WarSwitchChangeDetail, before: { checked: boolean; indeterminate: boolean }): void;
  onStorage: (event: StorageEvent) => void;
  onOnline: () => void;
  syncMaster(): void;
  afterApply(): void;
  now(): number;
  shouldUpdate(): boolean;
  fail(source: string, error: unknown): void;
  readonly activeAdapter: WarSwitchAdapter;
  readonly activeLocale: string;
  msg(key: string, values?: { [name: string]: string }): string;
  numberOptions(extra?: Intl.NumberFormatOptions): Intl.NumberFormatOptions;
  onScheme: () => void;
  themeTokens(): { [name: string]: string };
  applyTheme(): void;
  referencedText(attribute: string): string;
  stateText(): string;
  next(): SwitchModel;
  detail(next: SwitchModel, cause: WarSwitchCause): WarSwitchChangeDetail;
  commit(next: SwitchModel, cause: WarSwitchCause): boolean;
  announceState(kind: 'reset' | 'change'): void;
  needsConfirm(next: SwitchModel): boolean;
  gate(next: SwitchModel, cause: WarSwitchCause): boolean | Promise<boolean>;
  feedback(): void;
  request(cause: WarSwitchCause, forced?: SwitchModel): Promise<void>;
  settle(accepted: boolean, next: SwitchModel, cause: WarSwitchCause): void;
  answer(accepted: boolean): void;
  watchWidth(): void;
  adoptFallback(): void;
  onInvalid: () => void;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  readonly missing: boolean;
  readonly message: string;
  readonly showInvalid: boolean;
  syncForm(): void;
  readonly rtl: boolean;
  onKeydown: (event: KeyboardEvent) => void;
  onKeyup: (event: KeyboardEvent) => void;
  onShortcut: (event: KeyboardEvent) => void;
  onPointerdown: (event: PointerEvent) => void;
  onPointermove: (event: PointerEvent) => void;
  onPointerend: (event: PointerEvent) => void;
  onClick: (event: MouseEvent) => void;
  onBlur: () => void;
  onPromptKey: (event: KeyboardEvent) => void;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarSwitch as the split modules see it: public members plus SwitchInternals. */
export type SwitchHost = Pick<WarSwitch, keyof WarSwitch> & SwitchInternals;

/** Gives the split modules typed access to the element's private members. */
export function getSwitchHost(element: WarElement): SwitchHost {
  return element as unknown as SwitchHost;
}
