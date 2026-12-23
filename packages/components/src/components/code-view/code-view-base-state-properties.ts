import type { PropertyDeclarations } from 'lit';
import type { SchemaDef, TokenOverlay } from './code-view-types.js';
import { CodeViewDiffValidationBase } from './code-view-base-diff-validation.js';

/** Declares the overlay, limit and internal state properties of the code view. */
export class CodeViewStatePropertiesBase extends CodeViewDiffValidationBase {
  static override properties: PropertyDeclarations = {
    schema: { attribute: false },
    overlays: { attribute: false },
    virtualize: { type: Number },
    maxLineLength: { type: Number, attribute: 'max-line-length' },
    maxLines: { type: Number, attribute: 'max-lines' },
    noShortcuts: { type: Boolean, attribute: 'no-shortcuts' },
    showCount: { type: Boolean, attribute: 'show-count' },
    hydrated: { type: Boolean, reflect: true },
    _child: { state: true },
    _collapsed: { state: true },
    _findOpen: { state: true },
    _query: { state: true },
    _matchIndex: { state: true },
    _expanded: { state: true },
    _vStart: { state: true },
    _vEnd: { state: true },
    _hover: { state: true },
    _streamStatus: { state: true },
    _problemsOpen: { state: true },
    _copied: { state: true },
    _rev: { state: true },
  };

  declare schema: SchemaDef | undefined;

  declare overlays: readonly TokenOverlay[];

  declare virtualize: number;

  declare maxLineLength: number;

  declare maxLines: number;

  declare noShortcuts: boolean;

  declare showCount: boolean;

  declare hydrated: boolean;

  declare _child: string;

  declare _collapsed: boolean;

  declare _findOpen: boolean;

  declare _query: string;

  declare _matchIndex: number;

  declare _expanded: ReadonlySet<number>;

  declare _vStart: number;

  declare _vEnd: number;

  declare _hover: { text: string; line: number } | null;

  declare _streamStatus: '' | 'error' | 'aborted';

  declare _problemsOpen: boolean;

  declare _copied: boolean;

  declare _rev: number;

  constructor() {
    super();
    this.overlays = [];
    this.virtualize = 5000;
    this.maxLineLength = 10_000;
    this.maxLines = 0;
    this.noShortcuts = false;
    this.showCount = false;
    this.hydrated = false;
    this._child = '';
    this._collapsed = true;
    this._findOpen = false;
    this._query = '';
    this._matchIndex = -1;
    this._expanded = new Set();
    this._vStart = 0;
    this._vEnd = 200;
    this._hover = null;
    this._streamStatus = '';
    this._problemsOpen = false;
    this._copied = false;
    this._rev = 0;
  }
}
