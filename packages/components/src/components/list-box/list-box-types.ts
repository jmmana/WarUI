import type { TemplateResult } from 'lit';
import type { PaletteName } from '@warlockcode/warui-themes';
import type { WarListBoxInput, WarListBoxItem } from './list-box-model.js';

export type WarListBoxSource =
  'pointer' | 'keyboard' | 'api' | 'paste' | 'button';

export interface WarListBoxChangeDetail {
  value: string[];
  items: readonly WarListBoxItem[];
  source: WarListBoxSource;
}

export interface WarListBoxFacet {
  field: string;
  label: string;
}

export interface WarListBoxAction {
  id: string;
  label: string;
}

export type WarListBoxPreset =
  | ''
  | 'people'
  | 'settings'
  | 'files'
  | 'tags'
  | 'activity'
  | 'checklist'
  | 'commands'
  | 'swatches'
  | 'locales'
  | 'slots'
  | 'ranking'
  | 'diff';

export type WarListBoxPalette = PaletteName | '';

export type WarListBoxNumberFormat = Intl.NumberFormatOptions;

export type WarListBoxDateFormat = Intl.DateTimeFormatOptions;

export type WarListBoxItemTemplate = (
  item: WarListBoxItem,
  state: { selected: boolean; active: boolean },
) => TemplateResult | string;
export type WarListBoxFilter = (item: WarListBoxItem, query: string) => boolean;
export type WarListBoxRank = (item: WarListBoxItem, query: string) => number;
export type WarListBoxComparer = (
  a: WarListBoxItem,
  b: WarListBoxItem,
) => number;
export type WarListBoxLoader = (
  query: string,
) => Promise<readonly WarListBoxInput[]>;
export type WarListBoxRule = (
  value: readonly string[],
) => string | null | undefined;

export interface WarListBoxState {
  value: string[];
  query: string;
  active: string | null;
  expandedKeys: string[];
  collapsedGroups: string[];
  scrollTop: number;
}

export interface Snapshot {
  items: readonly WarListBoxInput[];
  value: string[];
}
