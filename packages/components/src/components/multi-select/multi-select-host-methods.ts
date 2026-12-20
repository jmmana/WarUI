import { BulkSelection } from '@warlockcode/warui-core/listbox/bulk-selection';
import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { MultiSelectKeyMessageKey } from './ms-keys.js';

/** Private methods of WarMultiSelect. */
export interface MultiSelectHostMethods {
  storeState(): { count: number; query: string; open: boolean; };
  mark(name: string): void;
  create(text: string): boolean;
  bulk(): BulkSelection<unknown>;
  toggle(option: OptionItem<unknown>): void;
  move(direction: 1 | -1): void;
  keySay(key: MultiSelectKeyMessageKey, params?: Record<string, string | number>): void;
  keyAction(event: KeyboardEvent): import("./ms-keys.js").MultiSelectKeyAction | undefined;
  axis(): VirtualAxis;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
