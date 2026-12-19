import type { WarToasterStore } from './toast-store.js';
import type { WarToastCenter } from './war-toast-center.js';
import type { PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarToastHistoryEntry } from './toast-history.js';
import type { Row } from './toast-center-types.js';

/** Private and protected members of WarToastCenter used by the split modules. */
export interface ToastCenterInternals {
  localize: LocalizeController;
  bound: WarToasterStore | undefined;
  unsubscribe: (() => void) | undefined;
  willUpdate(changed: PropertyValues): void;
  attach(): void;
  setOpen(open: boolean): void;
  text(key: string, values?: Record<string, string | number>): string;
  visible(): WarToastHistoryEntry[];
  rows(): Row[];
  virtual(total: number): boolean;
  onFilter(event: Event): void;
  clear(): void;
  toggleRead(entry: WarToastHistoryEntry): void;
  onKey(event: KeyboardEvent, entry?: WarToastHistoryEntry): void;
  updated(): void;
  window(total: number): [number, number];
  renderRow(row: Row): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarToastCenter as the split modules see it: public members plus ToastCenterInternals. */
export type ToastCenterHost = Pick<WarToastCenter, keyof WarToastCenter> & ToastCenterInternals;

/** Gives the split modules typed access to the element's private members. */
export function getToastCenterHost(element: WarToastCenter): ToastCenterHost {
  return element as unknown as ToastCenterHost;
}
