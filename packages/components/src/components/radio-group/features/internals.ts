import type { WarRadioGroup } from '../war-radio-group.js';
import type { WarRadioGroupOption } from '../types.js';

/**
 * Members of WarRadioGroup that stay private to applications but are shared
 * with its feature modules. Features cast the host: `host as unknown as RadioGroupInternals`.
 */
export interface RadioGroupInternals {
  value: string;
  options: readonly WarRadioGroupOption[];
  persistKey: string;
  sensitive: boolean;
  readOnly: boolean;
  effectivelyDisabled: boolean;
  allowOther: boolean;
  otherText: string;
  preview: boolean;
  previewTemplate: ((option: WarRadioGroupOption) => unknown) | undefined;
  summary: boolean;
  summaryTemplate: ((option: WarRadioGroupOption | undefined) => unknown) | undefined;
  selected: WarRadioGroupOption | undefined;
  loadItems:
    | ((signal: AbortSignal) => Promise<readonly WarRadioGroupOption[]>)
    | undefined;
  cacheKey: string;
  loading: boolean;
  errorState: string;
  request: AbortController | undefined;
  text(key: string, values?: Record<string, string | number>): string;
  labelOf(item: WarRadioGroupOption | undefined): string;
  emit(name: string, detail: unknown): void;
  storage(): Storage | undefined;
}

export type RadioGroupHost = WarRadioGroup;
