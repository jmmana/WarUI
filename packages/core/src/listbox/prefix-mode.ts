export interface PrefixModeDefinition {
  id: string;
  /** Leading text that selects the mode, for example `>`. Omit for the default mode. */
  prefix?: string;
  /** Accessible name of the listbox in this mode. */
  label?: string;
  /** Input placeholder in this mode. */
  placeholder?: string;
  /** Polite announcement on entering the mode. Default `<label> mode`. */
  announcement?: string;
}

export interface PrefixModeChange {
  previous: string;
  next: string;
}

export interface PrefixModeConfig {
  modes?: readonly PrefixModeDefinition[];
  /** Mode id when no prefix is typed. Default: the first mode without a prefix. */
  defaultMode?: string;
  /** Fires once per transition. */
  onModeChange?: (detail: PrefixModeChange) => void;
  /** Receives the announcement for a shared live region. */
  onAnnounce?: (text: string) => void;
}

export interface PrefixParseResult {
  mode: string;
  /** The effective search term: the query without the prefix and the whitespace after it. */
  term: string;
  /** The prefix that matched, as configured. */
  prefix?: string;
}

export const DEFAULT_PREFIX_MODES: readonly PrefixModeDefinition[] = [
  {
    id: 'all',
    label: 'All results',
    placeholder: 'Search…',
    announcement: 'All results',
  },
  {
    id: 'commands',
    prefix: '>',
    label: 'Commands',
    placeholder: 'Type a command',
    announcement: 'Command mode',
  },
];

/** Folds full-width ASCII (U+FF01-FF5E) and the ideographic space to ASCII. Length is kept. */
function foldWidth(text: string): string {
  return text.replace(/[\uFF01-\uFF5E\u3000]/g, (char) =>
    char === '\u3000'
      ? ' '
      : String.fromCharCode(char.charCodeAt(0) - 0xfee0),
  );
}

/**
 * Prefix modes for the query input. A prefix is recognized only at position 0 and is removed
 * from the effective search term. Full-width forms such as `＞` are treated like `>`.
 */
export class PrefixModeModel {
  private readonly modes: readonly PrefixModeDefinition[];
  private readonly byPrefixLength: readonly PrefixModeDefinition[];
  private readonly baseMode: string;
  private current: string;

  constructor(private readonly config: PrefixModeConfig = {}) {
    this.modes = config.modes ?? DEFAULT_PREFIX_MODES;
    this.byPrefixLength = this.modes
      .filter((mode) => mode.prefix)
      .sort((a, b) => (b.prefix?.length ?? 0) - (a.prefix?.length ?? 0));
    this.baseMode =
      config.defaultMode ??
      this.modes.find((mode) => !mode.prefix)?.id ??
      this.modes[0]?.id ??
      '';
    this.current = this.baseMode;
  }

  /** The mode of the last `update()`. */
  get activeMode(): string {
    return this.current;
  }

  get placeholder(): string {
    return this.definition()?.placeholder ?? '';
  }

  /** Accessible name for the listbox in the current mode. */
  get listboxLabel(): string {
    return this.definition()?.label ?? '';
  }

  /** Reads the mode and effective term without changing state or firing events. */
  parse(text: string): PrefixParseResult {
    const folded = foldWidth(text);
    for (const mode of this.byPrefixLength) {
      const prefix = mode.prefix ?? '';
      if (!folded.startsWith(foldWidth(prefix))) continue;
      return {
        mode: mode.id,
        term: text.slice(prefix.length).replace(/^\s+/, ''),
        prefix,
      };
    }
    return { mode: this.baseMode, term: text };
  }

  /** Applies a new query. `onModeChange` and the announcement fire once per transition. */
  update(text: string): PrefixParseResult {
    const result = this.parse(text);
    if (result.mode !== this.current) {
      const previous = this.current;
      this.current = result.mode;
      this.config.onModeChange?.({ previous, next: result.mode });
      const definition = this.definition();
      this.config.onAnnounce?.(
        definition?.announcement ??
          `${definition?.label ?? result.mode} mode`,
      );
    }
    return result;
  }

  private definition(): PrefixModeDefinition | undefined {
    return this.modes.find((mode) => mode.id === this.current);
  }
}