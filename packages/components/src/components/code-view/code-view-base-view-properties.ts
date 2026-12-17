import type { PropertyDeclarations } from 'lit';
import type { WarCodeViewHoverProvider } from './code-view-types.js';
import { CodeViewStatePropertiesBase } from './code-view-base-state-properties.js';

/** Declares the reading, selection, diff and theme properties of the code view. */
export class CodeViewViewPropertiesBase extends CodeViewStatePropertiesBase {
  static override properties: PropertyDeclarations = {
    _folded: { state: true },
    _elideOpen: { state: true },
    _path: { state: true },
    _full: { state: true },
    reading: { type: String, reflect: true },
    _cur: { state: true },
    _goto: { state: true },
    bracketColors: {
      type: Boolean,
      attribute: 'bracket-colors',
      reflect: true,
    },
    _brActive: { state: true },
    showWhitespace: {
      type: Boolean,
      attribute: 'show-whitespace',
      reflect: true,
    },
    streamingCaret: { type: Boolean, attribute: 'streaming-caret' },
    motion: { type: String },
    lineSelect: { type: Boolean, attribute: 'line-select' },
    inspect: { type: Boolean, reflect: true },
    _sel: { state: true },
    _inspected: { state: true },
    _occ: { state: true },
    hoverProvider: { attribute: false },
    compareTo: { attribute: false },
    diffLayout: { type: String, attribute: 'diff-layout', reflect: true },
    diffIgnore: { type: String, attribute: 'diff-ignore' },
    diffContext: { type: Number, attribute: 'diff-context' },
    formatDiff: { type: Boolean, attribute: 'format-diff', reflect: true },
    _diffOpen: { state: true },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    fontSize: { type: String, attribute: 'font-size' },
  };

  declare _folded: ReadonlySet<number>;

  declare _elideOpen: ReadonlySet<number>;

  declare _path: string;

  declare _full: boolean;

  declare reading: string;

  declare _cur: number;

  declare _goto: boolean;

  declare bracketColors: boolean;

  declare _brActive: number;

  declare showWhitespace: boolean;

  declare streamingCaret: boolean;

  declare motion: string;

  declare lineSelect: boolean;

  declare inspect: boolean;

  declare _sel: readonly [number, number] | null;

  declare _inspected: string;

  declare _occ: string;

  declare hoverProvider: WarCodeViewHoverProvider | undefined;

  declare compareTo: string | null | undefined;

  declare diffLayout: 'inline' | 'split';

  declare diffIgnore: string;

  declare diffContext: number;

  declare formatDiff: boolean;

  declare _diffOpen: ReadonlySet<number>;

  declare theme: string;

  declare density: string;

  declare variant: string;

  declare fontSize: string;

  constructor() {
    super();
    this._folded = new Set();
    this._elideOpen = new Set();
    this._path = '';
    this._full = false;
    this.reading = 'continuous';
    this._cur = 1;
    this._goto = false;
    this.bracketColors = false;
    this._brActive = -1;
    this.showWhitespace = false;
    this.streamingCaret = false;
    this.motion = 'auto';
    this.lineSelect = false;
    this.inspect = false;
    this._sel = null;
    this._inspected = '';
    this._occ = '';
    this.diffLayout = 'inline';
    this.diffIgnore = '';
    this.diffContext = 0;
    this.formatDiff = false;
    this._diffOpen = new Set();
    this.theme = '';
    this.density = '';
    this.variant = '';
    this.fontSize = '';
  }
}
