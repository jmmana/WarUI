import type { WarSplitButton } from './war-split-button.js';
import type { PropertyValues } from 'lit';
import type { WarDropdownItem } from '../dropdown/war-dropdown.js';
import type { WarSplitButtonTrackDetail } from './split-button-types.js';

/** Private and protected members of WarSplitButton used by the split modules. */
export interface SplitButtonInternals {
  spoken: string;
  observer: MutationObserver | undefined;
  declarativeCache: WarDropdownItem[] | undefined;
  readonly primaryText: string;
  keys: (event: KeyboardEvent) => void;
  renderTrigger(): unknown;
  renderBody(): unknown;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
fire<T = unknown>(name: string, detail?: T, cancelable?: boolean): boolean;
rebind(): void;
renderTriggerSlot(): unknown;
feature<T>(name: string): T | undefined;
renderFeature(name: string, ...args: unknown[]): unknown;
readonly source: readonly WarDropdownItem[];
moreLabel(): string;
declarative(): WarDropdownItem[];
track(type: WarSplitButtonTrackDetail['type'], id: string): void;
failed(id: string, error: unknown): void;
completed(id: string): void;
run(id: string, action?: () => unknown): Promise<void>;
readonly primaryButton: HTMLButtonElement | null;
readonly triggerButton: HTMLButtonElement | null;
spinner(): unknown;
}

/** WarSplitButton as the split modules see it: public members plus SplitButtonInternals. */
export type SplitButtonHost = Pick<WarSplitButton, keyof WarSplitButton> & SplitButtonInternals;

/** Gives the split modules typed access to the element's private members. */
export function getSplitButtonHost(element: object): SplitButtonHost {
  return element as unknown as SplitButtonHost;
}

/** Views a SplitButtonHost as WarSplitButton for feature controller calls. */
export function asSplitButton(host: SplitButtonHost): WarSplitButton {
  return host as unknown as WarSplitButton;
}
