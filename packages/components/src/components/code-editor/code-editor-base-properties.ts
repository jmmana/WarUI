import type { PropertyDeclarations } from 'lit';
import { FormAssociatedMixin } from '../../base/form-associated.js';
import { WarElement } from '../../base/war-element.js';
import type {
  WarCodeCompletions,
  WarCodeEditorDiagnostic,
} from './code-editor-types.js';

/** The public properties of the code editor. */
export class CodeEditorPropertiesBase extends FormAssociatedMixin(WarElement) {
  static override properties: PropertyDeclarations = {
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    placeholder: { type: String },
    language: { type: String, reflect: true },
    dialect: { type: String },
    lineNumbers: { type: Boolean, attribute: 'line-numbers', reflect: true },
    wrap: { type: Boolean, reflect: true },
    tabSize: { type: Number, attribute: 'tab-size' },
    highlightActiveLine: {
      type: Boolean,
      attribute: 'highlight-active-line',
    },
    tabMovesFocus: { type: Boolean, attribute: 'tab-moves-focus' },
    label: { type: String },
    height: { type: String },
    minHeight: { type: String, attribute: 'min-height' },
    maxHeight: { type: String, attribute: 'max-height' },
    completions: { attribute: false },
    diagnostics: { attribute: false },
    formatOptions: { attribute: false },
  };

  declare readOnly: boolean;
  declare placeholder: string;
  /** `sql` (and its dialects), `json`, `javascript`, `typescript`, `python` or `text`. */
  declare language: string;
  /** SQL dialect when `language="sql"`, such as `tsql` or `plpgsql`. */
  declare dialect: string;
  declare lineNumbers: boolean;
  declare wrap: boolean;
  declare tabSize: number;
  declare highlightActiveLine: boolean;
  /** When true, Tab leaves the editor instead of indenting. */
  declare tabMovesFocus: boolean;
  /** Accessible name; the text of a `<label>` is used when empty. */
  declare label: string;
  declare height: string;
  declare minHeight: string;
  declare maxHeight: string;
  declare completions: WarCodeCompletions | null;
  declare diagnostics: readonly WarCodeEditorDiagnostic[];
  /** Options for `format()`, such as `{ keywordCase: 'upper' }` for SQL. */
  declare formatOptions: Record<string, unknown>;

  constructor() {
    super();
    this.readOnly = false;
    this.placeholder = '';
    this.language = 'text';
    this.dialect = '';
    this.lineNumbers = false;
    this.wrap = false;
    this.tabSize = 2;
    this.highlightActiveLine = false;
    this.tabMovesFocus = false;
    this.label = '';
    this.height = '';
    this.minHeight = '';
    this.maxHeight = '';
    this.completions = null;
    this.diagnostics = [];
    this.formatOptions = {};
  }
}
