import { getCodeViewHost } from './code-view-host.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { getPlainLanguage } from './code-view-engine.js';
import type { CodeViewEngine } from './code-view-engine.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { codeViewMessages } from './code-view-messages.js';
import type { WarCodeViewMessages } from './code-view-messages.js';
import type {
  LanguageDefinition,
  LineTokens,
  CodeDiagnostic,
  WarCodeViewStatus,
  WarCodeViewFormatDetail,
  WarCodeViewStreamEndDetail,
  DiffLine,
  TokenOverlay,
} from './code-view-types.js';
import type * as codeView from '@warlockcode/warui-core/code-view';
import { WarElement } from '../../base/war-element.js';

/** Holds the private state, the message getter and the status getters of the code view. */
export class CodeViewStateBase extends WarElement {
  private readonly live = new LiveRegionController(this);

  private langDef: LanguageDefinition = getPlainLanguage();

  private rawLines: string[] = [];

  private visible = '';

  private tokenCache: LineTokens = { lines: [], states: [''] };

  private lineKey = '';

  private highlighted: Set<number> = new Set();

  private auto: CodeDiagnostic[] = [];

  private merged: CodeDiagnostic[] = [];

  private byLine = new Map<number, CodeDiagnostic[]>();

  private status: WarCodeViewStatus = 'unchecked';

  private formatResult: WarCodeViewFormatDetail = {
    formatted: false,
    ok: true,
  };

  private truncatedFrom = 0;

  private buffer = '';

  private frame: ReturnType<typeof setTimeout> | undefined;

  private validateTimer: ReturnType<typeof setTimeout> | undefined;

  private validateRun = 0;

  private abort: AbortController | undefined;

  private current = -1;

  private copyTimer: ReturnType<typeof setTimeout> | undefined;

  private lastDiagKey = '';

  private get msg(): WarCodeViewMessages {
    const host = getCodeViewHost(this);
    return codeViewMessages(
      host.locale || closestAttribute(this, 'lang') || 'en',
    );
  }

  // ---- public API -------------------------------------------------------------------------

  /** Text currently shown (formatted or original, truncated to `max-length`). */
  get visibleText(): string {
    return this.visible;
  }

  get lineCount(): number {
    return this.rawLines.length;
  }

  /** Merged host, built-in and validator diagnostics for the visible text. */
  get allDiagnostics(): readonly CodeDiagnostic[] {
    return this.merged;
  }

  get validationStatus(): WarCodeViewStatus {
    return this.status;
  }

  private seenEngine: CodeViewEngine | undefined;

  private isEngineFailed = false;

  private isEngineIgnored = false;

  private engineRun: Promise<unknown> | undefined;

  private serverText: { code: string; text: string } | undefined;

  private isAutoFormatOff = false;

  private streamAbort: AbortController | undefined;

  private pendingStreamEnd: WarCodeViewStreamEndDetail['status'] | undefined;

  // ---- search, navigation (CODEV-A23, A16-F11) ----------------------------------------------

  private findOpts: codeView.SearchOptions = {};

  private hits: codeView.SearchMatch[] = [];

  private searchErr: 'invalid' | 'slow' | undefined;

  private searchSource: 'api' | 'ui' = 'api';

  private isSearchPending = false;

  private marks = new Map<
    number,
    { start: number; end: number; kind: 'hit' | 'term' | 'xhl' | 'occ' }[]
  >();

  private revealed = new Set<number>();

  private revealTimer: ReturnType<typeof setTimeout> | undefined;

  private rowH = 0;

  // ---------------------------------------------------------------- folding (A16-F09, A09-F08)
  private foldKey = '';

  private foldCache: codeView.FoldRange[] = [];

  private expandTrigger: HTMLElement | null = null;

  private autoDef: LanguageDefinition = getPlainLanguage();

  private detectedFor: string | undefined;

  private appliedTheme: string[] = [];

  private diffRows: DiffLine[] | undefined;

  private fmtDiffInfo: { original: string; unchanged: boolean } | null = null;

  private hunkAt = -1;

  private hiddenLines = 0;

  private lineStarts: number[] = [];

  private isPinned = true;

  private parsedMarks = new Map<number, string>();

  private annByLine = new Map<
    number,
    { start: number; end: number; message: string; kind: string }[]
  >();

  private annList: { line: number; message: string }[] = [];

  private lastValidated = '\u0000';

  // ---------------------------------------------------------------- worker tokenization (A20-F04)
  private workerRun = 0;

  private workerInstance: codeView.WorkerLike | null = null;

  private hiddenProblems = 0;

  private isCheckedOnce = false;

  private isValidateRunning = false;

  private brKey = '';

  private brMap = new Map<
    string,
    { depth: number; invalid: boolean; id: number }
  >();

  private embKey = '';

  private embCache: TokenOverlay[] = [];

  private schemaKey = '';

  private schemaCache: TokenOverlay[] = [];
}
