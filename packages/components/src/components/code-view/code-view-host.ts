import type {
  CodeDiagnostic,
  DiffLine,
  LanguageDefinition,
  LineTokens,
  TokenOverlay,
  WarCodeViewFormatDetail,
  WarCodeViewStatus,
  WarCodeViewStreamEndDetail,
} from './code-view-types.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarCodeView } from './war-code-view.js';
import type { WarCodeViewMessages } from './code-view-messages.js';
import type * as codeView from '@warlockcode/warui-core/code-view';
import type { CodeViewEngine } from './code-view-engine.js';

/** Private members of WarCodeView that the split files use. */
export interface CodeViewInternals {
  abort: AbortController | undefined;
  annByLine: Map<
    number,
    { start: number; end: number; message: string; kind: string }[]
  >;
  annList: { line: number; message: string }[];
  appliedTheme: string[];
  auto: CodeDiagnostic[];
  autoDef: LanguageDefinition;
  brKey: string;
  brMap: Map<string, { depth: number; invalid: boolean; id: number }>;
  buffer: string;
  byLine: Map<number, CodeDiagnostic[]>;
  isCheckedOnce: boolean;
  copyTimer: ReturnType<typeof setTimeout> | undefined;
  current: number;
  detectedFor: string | undefined;
  diffRows: DiffLine[] | undefined;
  embCache: TokenOverlay[];
  embKey: string;
  expandTrigger: HTMLElement | null;
  findOpts: codeView.SearchOptions;
  fmtDiffInfo: { original: string; unchanged: boolean } | null;
  foldCache: codeView.FoldRange[];
  foldKey: string;
  formatResult: WarCodeViewFormatDetail;
  frame: ReturnType<typeof setTimeout> | undefined;
  hiddenLines: number;
  hiddenProblems: number;
  highlighted: Set<number>;
  hits: codeView.SearchMatch[];
  hunkAt: number;
  langDef: LanguageDefinition;
  lastDiagKey: string;
  lastValidated: string;
  lineKey: string;
  lineStarts: number[];
  live: LiveRegionController;
  marks: Map<
    number,
    { start: number; end: number; kind: 'hit' | 'term' | 'xhl' | 'occ' }[]
  >;
  merged: CodeDiagnostic[];
  isAutoFormatOff: boolean;
  seenEngine: CodeViewEngine | undefined;
  isEngineFailed: boolean;
  isEngineIgnored: boolean;
  engineRun: Promise<unknown> | undefined;
  serverText: { code: string; text: string } | undefined;
  parsedMarks: Map<number, string>;
  pendingStreamEnd: WarCodeViewStreamEndDetail['status'] | undefined;
  isPinned: boolean;
  rawLines: string[];
  revealTimer: ReturnType<typeof setTimeout> | undefined;
  revealed: Set<number>;
  rowH: number;
  schemaCache: TokenOverlay[];
  schemaKey: string;
  searchErr: 'invalid' | 'slow' | undefined;
  isSearchPending: boolean;
  searchSource: 'api' | 'ui';
  status: WarCodeViewStatus;
  streamAbort: AbortController | undefined;
  tokenCache: LineTokens;
  truncatedFrom: number;
  validateRun: number;
  isValidateRunning: boolean;
  validateTimer: ReturnType<typeof setTimeout> | undefined;
  visible: string;
  workerInstance: codeView.WorkerLike | null;
  workerRun: number;
  readonly collapsible: boolean;
  getEmbeddedOverlays(): TokenOverlay[];
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean | undefined },
  ) => boolean;
  getLinesText([a, b]: readonly [number, number]): string;
  readonly msg: WarCodeViewMessages;
  renderFeature: (name: string, ...args: unknown[]) => unknown;
  readonly virtualActive: boolean;
}

/** WarCodeView as the split files see it: its public members plus CodeViewInternals. */
export type CodeViewHost = Pick<WarCodeView, keyof WarCodeView> &
  CodeViewInternals;

/** Gives the split files typed access to the private members of the code view. */
export function getCodeViewHost(element: WarElement): CodeViewHost {
  return element as unknown as CodeViewHost;
}
