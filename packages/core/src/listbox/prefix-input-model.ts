import type { PrefixMode, PrefixModeRegistry } from './prefix-modes.js';

/** `inline`: the prefix stays in the text. `badge`: the prefix becomes a badge before the input. */
export type PrefixDisplay = 'inline' | 'badge';

export type ModeChangeSource =
  | 'input'
  | 'backspace'
  | 'clear'
  | 'help'
  | 'registry'
  | 'api';

export interface ModeChangeDetail {
  mode: string | undefined;
  previous: string | undefined;
  source: ModeChangeSource;
}

export interface PrefixInputConfig {
  /** Default `'inline'`. */
  prefixDisplay?: PrefixDisplay;
  /** Whether clearing the input also leaves the active mode. Default `true`. */
  clearExitsMode?: boolean;
  /** Initial query, including the prefix. */
  query?: string;
  /** Always reports the FULL query, including the prefix, also in badge mode. */
  onQueryChange?: (query: string) => void;
  onModeChange?: (detail: ModeChangeDetail) => void;
}

export interface ModeBadge {
  id: string;
  label: string;
  prefix: string;
}

/**
 * Query state of a prefix-mode input. In badge mode the prefix is held outside the text:
 * `inputValue` excludes it while `query` (and `onQueryChange`) include it.
 */
export class PrefixInputModel<T = unknown> {
  private text = '';
  private badgeId: string | undefined;
  private lastMode: string | undefined;
  private lastQuery: string;
  private note = '';
  private display: PrefixDisplay;
  private exitOnClear: boolean;
  private readonly unsubscribe: () => void;

  constructor(
    readonly registry: PrefixModeRegistry<T>,
    private readonly config: PrefixInputConfig = {},
  ) {
    this.display = config.prefixDisplay ?? 'inline';
    this.exitOnClear = config.clearExitsMode !== false;
    this.apply(config.query ?? '');
    this.lastMode = this.activeMode?.id;
    this.lastQuery = this.query;
    this.unsubscribe = registry.subscribe(() => this.sync('registry'));
  }

  get prefixDisplay(): PrefixDisplay {
    return this.display;
  }

  get clearExitsMode(): boolean {
    return this.exitOnClear;
  }

  set clearExitsMode(value: boolean) {
    this.exitOnClear = value;
  }

  /** Switches the representation and keeps the full query. */
  setDisplay(display: PrefixDisplay): void {
    if (display === this.display) return;
    const query = this.query;
    this.display = display;
    this.apply(query);
    this.sync('api');
  }

  /** The active mode, or `undefined` for the default mode. */
  get activeMode(): PrefixMode<T> | undefined {
    return this.display === 'badge'
      ? this.registry.get(this.badgeId)
      : this.registry.resolve(this.text).mode;
  }

  /** Text shown in the input. In badge mode it excludes the prefix. */
  get inputValue(): string {
    return this.text;
  }

  /** The full query, including the prefix. */
  get query(): string {
    const mode =
      this.display === 'badge' ? this.registry.get(this.badgeId) : undefined;
    return mode ? mode.prefix + this.text : this.text;
  }

  /** The text to search for: the query without its prefix. */
  get term(): string {
    return this.display === 'badge'
      ? this.text
      : this.registry.resolve(this.text).term;
  }

  get badge(): ModeBadge | undefined {
    const mode =
      this.display === 'badge' ? this.registry.get(this.badgeId) : undefined;
    return mode
      ? { id: mode.id, label: mode.label ?? mode.id, prefix: mode.prefix }
      : undefined;
  }

  /** Part of the input description, for example `Mode: Tags`. Empty without a badge. */
  get description(): string {
    const badge = this.badge;
    return badge ? `Mode: ${badge.label}` : '';
  }

  /** Polite announcement of the last mode exit. Cleared on the next input. */
  get announcement(): string {
    return this.note;
  }

  get placeholder(): string {
    return this.registry.placeholderFor(this.activeMode);
  }

  get emptyText(): string {
    return this.registry.emptyTextFor(this.activeMode);
  }

  /** The help listing should be shown. */
  get helpVisible(): boolean {
    return this.registry.resolve(this.query).help;
  }

  /** The user changed the input text. */
  setInput(value: string): void {
    this.note = '';
    if (this.display === 'badge' && !this.activeMode) {
      const found = this.registry.resolve(value);
      if (found.mode) {
        this.badgeId = found.mode.id;
        this.text = found.term;
      } else {
        this.badgeId = undefined;
        this.text = value;
      }
    } else {
      this.text = value;
    }
    this.sync('input');
  }

  /** Controlled value from the outside, including the prefix. Does not echo `onQueryChange`. */
  setQuery(query: string): void {
    this.apply(query);
    this.sync('api', false);
  }

  /** A help entry was chosen: the query becomes the prefix plus a space. The caller keeps focus. */
  selectHelp(prefix: string): void {
    this.note = '';
    this.apply(`${prefix} `);
    this.sync('help');
  }

  /**
   * Handles Backspace. With a badge and the caret at position 0 without a selection, the mode is
   * left and `true` is returned: the caller must prevent the default. Otherwise returns `false`
   * and the browser deletes characters (a selection keeps the badge).
   */
  backspace(selection: { start: number; end: number }): boolean {
    const mode = this.activeMode;
    if (
      this.display !== 'badge' ||
      !mode ||
      selection.start !== 0 ||
      selection.end !== 0
    )
      return false;
    this.badgeId = undefined;
    this.note = `Exited ${mode.label ?? mode.id} mode`;
    this.sync('backspace');
    return true;
  }

  /** The clear button. Leaves the mode only when `clearExitsMode` is on. */
  clear(): void {
    const mode = this.activeMode;
    const exits = mode !== undefined && this.exitOnClear;
    if (this.display === 'badge') {
      this.text = '';
      if (exits) this.badgeId = undefined;
    } else {
      this.text = mode && !exits ? mode.prefix : '';
    }
    this.note = exits && mode ? `Exited ${mode.label ?? mode.id} mode` : '';
    this.sync('clear');
  }

  dispose(): void {
    this.unsubscribe();
  }

  private apply(query: string): void {
    if (this.display === 'badge') {
      const found = this.registry.resolve(query);
      if (found.mode) {
        this.badgeId = found.mode.id;
        this.text = found.term;
        return;
      }
      this.badgeId = undefined;
    }
    this.text = query;
  }

  private sync(source: ModeChangeSource, emitQuery = true): void {
    if (
      this.display === 'badge' &&
      this.badgeId !== undefined &&
      !this.registry.get(this.badgeId)
    ) {
      this.badgeId = undefined;
    }
    const mode = this.activeMode?.id;
    if (mode !== this.lastMode) {
      const previous = this.lastMode;
      this.lastMode = mode;
      this.config.onModeChange?.({ mode, previous, source });
    }
    const query = this.query;
    if (query !== this.lastQuery) {
      this.lastQuery = query;
      if (emitQuery) this.config.onQueryChange?.(query);
    }
  }
}