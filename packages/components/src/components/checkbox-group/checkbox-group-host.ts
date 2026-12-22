import type { TemplateResult } from 'lit';
import type { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarCheckboxGroupOption, WarCheckboxGroupFields, WarCheckboxGroupSelectionDetail } from './checkbox-group-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarCheckboxGroup } from './war-checkbox-group.js';

/** Every private member the chain classes of the checkbox-group share. */
export interface CheckboxGroupHostInternals {
  readonly localize: LocalizeController;
  mappedOptions: () => WarCheckboxGroupOption[];
  effectiveColumns: number;
  effectiveMaxHeight: number;
  readonly internals: ElementInternals | undefined;
  effectiveMinimum: number;
  limitMessage: () => string;
  feature: <T>(name: string) => T | undefined;
  effectiveMaximum: number;
  internalValue: readonly unknown[];
  visibleOptions: (options: readonly WarCheckboxGroupOption[]) => WarCheckboxGroupOption[];
  touchedState: boolean;
  emit: <T>(name: string, detail: T, options?: { cancelable?: boolean | undefined; }) => boolean;
  validationRun: number;
  selectionTouched: boolean;
  optionItems: readonly unknown[];
  visibility: IntersectionObserver | undefined;
  visibleOnScreen: boolean;
  resize: ResizeObserver | undefined;
  log: string[];
  renderCount: number;
  lastRenderMs: number;
  flatten: (options: readonly WarCheckboxGroupOption[]) => WarCheckboxGroupOption[];
  page: number;
  readonly features: Map<string, "loading" | "ready" | "failed">;
  renderFailure: boolean;
  readonly lastGoodCustom: Map<unknown, unknown>;
  applyValue: (next: readonly unknown[], source: "user" | "options" | "reset" | "select-all" | "invert" | "clear" | "rule" | "range", allowInvalid?: boolean) => void;
  loader: (() => Promise<readonly unknown[]>) | undefined;
  normalizeCache: { options: readonly unknown[]; adapter?: ((data: unknown) => readonly unknown[]) | undefined; fields: WarCheckboxGroupFields; normalized: WarCheckboxGroupOption[]; } | undefined;
  rangeAnchor: unknown;
  isDisabled: (option: WarCheckboxGroupOption) => boolean;
  adapt: (adapter: (data: unknown) => readonly unknown[], source: readonly unknown[]) => readonly unknown[];
  sortOptions: (options: WarCheckboxGroupOption[]) => WarCheckboxGroupOption[];
  limitError: string | undefined;
  text: (key: string, values?: Readonly<Record<string, string | number>>  ) => string;
  selectedSet: Set<unknown>;
  renderedTotal: number;
  customContent: (option: WarCheckboxGroupOption) => unknown;
  readonly handleInteraction: (event: FocusEvent) => void;
  readonly handleTouched: () => void;
  handleRangeKeydown: (event: KeyboardEvent, option: WarCheckboxGroupOption, index: number) => void;
  shiftClick: boolean;
  toggle: (value: unknown, checked: boolean, range?: boolean) => void;
  formatLocale: string;
  renderedOptionIndex: number;
  effectiveMaxVisible: number;
  expanded: boolean;
  textDirection: "ltr" | "rtl";
  renderOptionTemplates: (options: readonly WarCheckboxGroupOption[], depth?: number) => { key: unknown; template: TemplateResult; }[];
  readMarkupData: () => void;
  pendingAnnouncement: string;
  renderStart: number;
  syncForm: () => void;
  syncAppearance: () => void;
  missingNameReported: boolean;
  readonly handleSlottedChange: (event: CustomEvent<{ checked?: boolean | undefined; }>) => void;
  readonly handleSubmit: () => void;
  readonly handleLinkedChange: (event: CustomEvent<WarCheckboxGroupSelectionDetail>) => void;
  observeLayout: () => void;
  typeaheadTimer: number | undefined;
  announcementTimer: number | undefined;
}

/** The element with its private members visible to the base classes. */
export type CheckboxGroupHost = Pick<WarCheckboxGroup, keyof WarCheckboxGroup> & CheckboxGroupHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getCheckboxGroupHost(element: WarElement): CheckboxGroupHost {
  return element as unknown as CheckboxGroupHost;
}
