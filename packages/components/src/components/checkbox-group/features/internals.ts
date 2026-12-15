import type { LocalizeController } from '../../../controllers/localize-controller.js';
import type {
  WarCheckboxGroup,
  WarCheckboxGroupOption,
} from '../war-checkbox-group.js';

/**
 * Members of WarCheckboxGroup that stay private to applications but are shared
 * with its feature modules. Features cast the host:
 * `host as unknown as CheckboxGroupInternals`.
 */
export interface CheckboxGroupInternals {
  options: unknown;
  value: readonly unknown[] | undefined;
  persistKey: string;
  roving: boolean;
  rangeSelect: boolean;
  reorderable: boolean;
  announce: boolean;
  announceLevel: string;
  pendingAnnouncement: string;
  announcementTimer?: ReturnType<typeof setTimeout>;
  typeahead: string;
  typeaheadTimer?: ReturnType<typeof setTimeout>;
  rangeAnchor?: unknown;
  internalValue: readonly unknown[];
  selectionTouched: boolean;
  normalizeCache?: unknown;
  readonly selectedValues: readonly unknown[];
  readonly textDirection: 'ltr' | 'rtl';
  readonly renderRoot: HTMLElement | DocumentFragment;
  readonly localize: LocalizeController;
  mappedOptions(): WarCheckboxGroupOption[];
  visibleOptions(options: WarCheckboxGroupOption[]): WarCheckboxGroupOption[];
  flatten(options: WarCheckboxGroupOption[]): WarCheckboxGroupOption[];
  isDisabled(option: WarCheckboxGroupOption): boolean;
  toggle(value: unknown, checked: boolean, range?: boolean): void;
  text(key: string, values?: Record<string, string | number>): string;
  emit<T>(name: string, detail: T): boolean;
  requestUpdate(): void;
}

export type CheckboxGroupHost = WarCheckboxGroup;
