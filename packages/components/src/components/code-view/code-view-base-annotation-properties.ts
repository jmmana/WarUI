import type { PropertyDeclarations } from 'lit';
import type {
  WarCodeViewAction,
  WarCodeViewLineMarks,
  WarCodeViewAnnotation,
  WarCodeViewLineWidget,
  WarCodeViewInlayHint,
  WarCodeViewCallout,
  WarCodeViewEmbeddedRule,
  WarCodeViewWorkerLike,
  WarCodeViewGutterMarker,
  CodeDiagnostic,
} from './code-view-types.js';
import { CodeViewViewPropertiesBase } from './code-view-base-view-properties.js';

/** Declares the download, search, annotation, worker, folding and diagnostic action properties of the code view. */
export class CodeViewAnnotationPropertiesBase extends CodeViewViewPropertiesBase {
  static override properties: PropertyDeclarations = {
    downloadable: { type: Boolean, reflect: true },
    downloadName: { type: String, attribute: 'download-name' },
    explainable: { type: Boolean, reflect: true },
    actions: { attribute: false },
    startLine: { type: Number, attribute: 'start-line' },
    lineMarks: { attribute: false },
    collapseAfter: { type: Number, attribute: 'collapse-after' },
    follow: { type: Boolean, reflect: true },
    searchable: { type: Boolean, reflect: true },
    searchTerms: { attribute: false },
    highlightTerm: { type: String, attribute: 'highlight-term' },
    annotations: { attribute: false },
    lineWidgets: { attribute: false },
    inlayHints: { attribute: false },
    showInlayHints: { type: Boolean, attribute: 'show-inlay-hints' },
    announceInlayHints: { type: Boolean, attribute: 'announce-inlay-hints' },
    occurrenceHighlight: { type: Boolean, attribute: 'occurrence-highlight' },
    callouts: { attribute: false },
    embeddedLanguages: { attribute: false },
    embeddedSql: { type: Boolean, attribute: 'embedded-sql', reflect: true },
    stripPrompts: { type: Boolean, attribute: 'strip-prompts' },
    worker: { type: String, reflect: true },
    workerUrl: { type: String, attribute: 'worker-url' },
    workerThreshold: { type: Number, attribute: 'worker-threshold' },
    workerFactory: { attribute: false },
    elideAt: { type: Number, attribute: 'elide-at' },
    folding: { type: String, reflect: true },
    jsonPath: { type: Boolean, attribute: 'json-path' },
    jsonPathSyntax: { type: String, attribute: 'json-path-syntax' },
    lineAnchorPrefix: { type: String, attribute: 'line-anchor-prefix' },
    gutterMarkers: { attribute: false },
    expandable: { type: Boolean, reflect: true },
    minSeverity: { type: String, attribute: 'min-severity', reflect: true },
    diagnosticActions: { attribute: false },
  };

  declare downloadable: boolean;

  declare downloadName: string;

  declare explainable: boolean;

  declare actions: readonly WarCodeViewAction[];

  declare startLine: number;

  declare lineMarks: WarCodeViewLineMarks | undefined;

  declare collapseAfter: number;

  declare follow: boolean;

  declare searchable: boolean;

  declare searchTerms: readonly string[];

  declare highlightTerm: string;

  declare annotations: readonly WarCodeViewAnnotation[];

  declare lineWidgets: readonly WarCodeViewLineWidget[];

  declare inlayHints: readonly WarCodeViewInlayHint[];

  declare showInlayHints: boolean;

  declare announceInlayHints: boolean;

  declare occurrenceHighlight: boolean;

  declare callouts: readonly WarCodeViewCallout[];

  declare embeddedLanguages: readonly WarCodeViewEmbeddedRule[];

  declare embeddedSql: boolean;

  declare stripPrompts: boolean;

  declare worker: 'off' | 'auto' | 'on';

  declare workerUrl: string;

  declare workerThreshold: number;

  declare workerFactory: ((url: string) => WarCodeViewWorkerLike) | undefined;

  declare elideAt: number;

  declare folding: '' | 'statement' | 'block' | 'indent';

  declare jsonPath: boolean;

  declare jsonPathSyntax: 'jsonpath' | 'js';

  declare lineAnchorPrefix: string;

  declare gutterMarkers: readonly WarCodeViewGutterMarker[];

  declare expandable: boolean;

  declare minSeverity: '' | 'error' | 'warning' | 'info';

  declare diagnosticActions:
    | ((d: CodeDiagnostic) => readonly WarCodeViewAction[])
    | undefined;

  constructor() {
    super();
    this.downloadable = false;
    this.downloadName = '';
    this.explainable = false;
    this.actions = [];
    this.startLine = 1;
    this.collapseAfter = 0;
    this.follow = false;
    this.searchable = false;
    this.searchTerms = [];
    this.highlightTerm = '';
    this.annotations = [];
    this.lineWidgets = [];
    this.inlayHints = [];
    this.showInlayHints = true;
    this.announceInlayHints = false;
    this.occurrenceHighlight = false;
    this.callouts = [];
    this.embeddedLanguages = [];
    this.embeddedSql = false;
    this.stripPrompts = false;
    this.worker = 'off';
    this.workerUrl = '';
    this.workerThreshold = 200_000;
    this.elideAt = 0;
    this.folding = '';
    this.jsonPath = false;
    this.jsonPathSyntax = 'jsonpath';
    this.lineAnchorPrefix = 'L';
    this.gutterMarkers = [];
    this.expandable = false;
    this.minSeverity = '';
  }
}
