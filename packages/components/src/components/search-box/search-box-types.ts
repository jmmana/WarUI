import type { WarSearchBoxDateRange } from './extras.js';
import type { Suggestion } from './suggest.js';

export type WarSearchBoxSuggestion = Suggestion;

/** A place or address returned by the host's geocoding service. */
export interface WarSearchBoxPlace extends Suggestion {
  parts?: Readonly<Record<string, string>>;
  lat?: number;
  lon?: number;
}

/** The part of the Web Speech recogniser that the box uses. */
export interface WarSearchBoxRecognizer {
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
}

/** Snapshot returned by `getState()`. */
export interface WarSearchBoxState {
  value: string;
  normalized: string;
  state: string;
  open: boolean;
  activeIndex: number;
  options: string[];
  page: number | undefined;
  refinements: string[];
  dateRange: WarSearchBoxDateRange | undefined;
  composing: boolean;
  paused: boolean;
}

export type SearchSource =
  | 'submit'
  | 'debounce'
  | 'select'
  | 'scan'
  | 'voice'
  | 'page'
  | 'history'
  | 'programmatic';

export interface Entry {
  id: string;
  kind: 'suggestion' | 'recent' | 'popular' | 'saved' | 'manual';
  label: string;
  group?: string;
  detail?: string;
  ranges: Array<[number, number]>;
  suggestion?: Suggestion;
}
