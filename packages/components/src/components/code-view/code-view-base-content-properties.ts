import type { PropertyDeclarations } from 'lit';
import type {
  LineRange,
  FormatSqlOptions,
  WarCodeViewCopySource,
  WarCodeViewHighlighter,
  WarCodeViewValidator,
  CodeDiagnostic,
} from './code-view-types.js';
import { CodeViewAnnotationPropertiesBase } from './code-view-base-annotation-properties.js';

/** Declares the content, language, validation and copy properties of the code view. */
export class CodeViewContentPropertiesBase extends CodeViewAnnotationPropertiesBase {
  static override properties: PropertyDeclarations = {
    code: { type: String },
    language: { type: String, reflect: true },
    dialect: { type: String, reflect: true },
    lineNumbers: { type: Boolean, attribute: 'line-numbers', reflect: true },
    wrap: { type: Boolean, reflect: true },
    highlightLines: { attribute: 'highlight-lines' },
    label: { type: String },
    languageLabel: { type: String, attribute: 'language-label' },
    noHeader: { type: Boolean, attribute: 'no-header', reflect: true },
    noCopy: { type: Boolean, attribute: 'no-copy', reflect: true },
    formatToggle: { type: Boolean, attribute: 'format-toggle', reflect: true },
    formatted: { type: Boolean, reflect: true },
    formatOptions: { attribute: false },
    copySource: { type: String, attribute: 'copy-source' },
    streaming: { type: Boolean, reflect: true },
    maxHeight: { type: String, attribute: 'max-height' },
    height: { type: String },
    maxLength: { type: Number, attribute: 'max-length' },
    locale: { type: String },
    highlighter: { attribute: false },
    validator: { attribute: false },
    diagnostics: { attribute: false },
    noBuiltinChecks: {
      type: Boolean,
      attribute: 'no-builtin-checks',
      reflect: true,
    },
    validateOnChange: { type: Boolean, attribute: 'validate-on-change' },
    validateDelay: { type: Number, attribute: 'validate-delay' },
    dedent: { type: Boolean },
    trimBlankLines: { type: Boolean, attribute: 'trim-blank-lines' },
    tabSize: { type: Number, attribute: 'tab-size' },
    placeholder: { type: String },
    inline: { type: Boolean, reflect: true },
    fileName: { type: String, attribute: 'file-name' },
    caption: { type: String },
    copyTransform: { attribute: false },
  };

  declare code: string;

  declare language: string;

  declare dialect: string;

  declare lineNumbers: boolean;

  declare wrap: boolean;

  declare highlightLines: string | number | readonly LineRange[] | undefined;

  declare label: string;

  declare languageLabel: string;

  declare noHeader: boolean;

  declare noCopy: boolean;

  declare formatToggle: boolean;

  declare formatted: boolean;

  declare formatOptions: FormatSqlOptions | undefined;

  declare copySource: WarCodeViewCopySource;

  declare streaming: boolean;

  declare maxHeight: string;

  declare height: string;

  declare maxLength: number;

  declare locale: string;

  declare highlighter: WarCodeViewHighlighter | undefined;

  declare validator: WarCodeViewValidator | undefined;

  declare diagnostics: readonly Partial<CodeDiagnostic>[];

  declare noBuiltinChecks: boolean;

  declare validateOnChange: boolean;

  declare validateDelay: number;

  declare dedent: boolean;

  declare trimBlankLines: boolean;

  declare tabSize: number;

  declare placeholder: string;

  declare inline: boolean;

  declare fileName: string;

  declare caption: string;

  declare copyTransform:
    ((text: string, source: WarCodeViewCopySource) => string) | undefined;

  constructor() {
    super();
    this.code = '';
    this.language = 'text';
    this.dialect = '';
    this.lineNumbers = false;
    this.wrap = false;
    this.label = '';
    this.languageLabel = '';
    this.noHeader = false;
    this.noCopy = false;
    this.formatToggle = false;
    this.formatted = false;
    this.copySource = 'visible';
    this.streaming = false;
    this.maxHeight = '';
    this.height = '';
    this.maxLength = 500_000;
    this.locale = '';
    this.diagnostics = [];
    this.noBuiltinChecks = false;
    this.validateOnChange = true;
    this.validateDelay = 150;
    this.dedent = false;
    this.trimBlankLines = false;
    this.tabSize = 4;
    this.placeholder = '';
    this.inline = false;
    this.fileName = '';
    this.caption = '';
  }
}
