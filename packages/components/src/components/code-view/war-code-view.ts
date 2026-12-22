
import type { WarCodeViewStreamEndDetail } from './code-view-types.js';
import type { PropertyValues, TemplateResult } from 'lit';
import { formatCodeView } from './code-view-messages.js';
import { CodeViewAnnotationPropertiesBase } from './code-view-base-annotation-properties.js';
import { CodeViewViewPropertiesBase } from './code-view-base-view-properties.js';
import { CodeViewStatePropertiesBase } from './code-view-base-state-properties.js';
import type { PropertyDeclarations } from 'lit';
import { CodeViewContentPropertiesBase } from './code-view-base-content-properties.js';
import { WarElement } from '../../base/war-element.js';
import { applyValidationSchedule } from './code-view-validation.js';
import { applyUpdateChanges, getChildSource } from './code-view-update.js';
import { brandThemes } from './code-view-constants.js';
import * as codeView from '@warlockcode/warui-core/code-view';
import { getEngine, loadEngine } from './code-view-engine.js';
import type { CodeViewHost } from './code-view-host.js';
import { codeViewStyles } from './code-view-styles.js';
import { defineFeatures } from '../../base/features.js';
import { getCodeViewHost } from './code-view-host.js';
import { getRowHeight, syncOverflow } from './code-view-virtual.js';
import { render as renderTemplate } from './code-view-template.js';

export type {
  WarCodeViewCopySourceExtra,
  WarCodeViewEmbeddedRule,
  WarCodeViewWorkerLike,
  WarCodeViewLineWidget,
  WarCodeViewInlayHint,
  WarCodeViewCallout,
  WarCodeViewAnnotation,
  WarCodeViewTokenInfo,
  WarCodeViewHoverProvider,
  WarCodeViewGutterMarker,
  WarCodeViewAction,
  WarCodeViewLineMarks,
  WarCodeViewCopySource,
  WarCodeViewStatus,
  WarCodeViewHighlightContext,
  WarCodeViewHighlighter,
  WarCodeViewValidatorContext,
  WarCodeViewValidator,
  WarCodeViewCopyDetail,
  WarCodeViewFormatDetail,
  WarCodeViewDiagnosticsDetail,
  WarCodeViewStreamEndDetail,
} from './code-view-types.js';

/** Registers a brand theme: a set of `--war-code-view-*` custom properties applied with `theme="name"`. */
export function registerWarCodeViewTheme(
  name: string,
  tokens: Record<string, string>,
): void {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(tokens))
    if (/^--war-code-view-[\w-]+$/.test(k) && typeof v === 'string')
      clean[k] = v;
  brandThemes.set(name, clean);
}

/** True when lines change with the engine (format, comparison, folds), so painting before it would jump. */
function isEngineNeededFirst(host: CodeViewHost): boolean {
  return (
    host.formatted ||
    host.formatDiff ||
    !!host.folding ||
    typeof host.compareTo === 'string' ||
    host.copySource === 'formatted'
  );
}

/** Starts the engine download; a failed one leaves the plain text and lets the host validator run. */
function applyEngineLoad(host: CodeViewHost): void {
  if (getEngine(host)) return;
  (host as unknown as { engineRun: Promise<unknown> }).engineRun = loadEngine(
    host,
  ).then((engine) => {
    host.isEngineFailed = !engine;
    if (engine) return;
    applyValidationSchedule(host);
    host.requestUpdate();
  });
}

/**
 * Read-only code viewer for generated SQL: dependency-free highlighting, an SQL formatter,
 * honest syntax checks and streaming support. The source is untrusted text and is never rendered as HTML.
 * @tag war-code-view
 * @attr code - The source text (controlled, read-only).
 * @attr language - `sql`, `tsql`, `plpgsql`, `mysql`, `sqlite`, `plsql`, `text` or a registered language.
 * @attr dialect - SQL dialect when `language="sql"`.
 * @attr line-numbers - Shows line numbers.
 * @attr wrap - Wraps long lines instead of scrolling horizontally.
 * @attr highlight-lines - Highlighted lines, such as `2,4-6`.
 * @attr label - Accessible name of the code region.
 * @attr no-header - Hides the header.
 * @attr no-copy - Hides the copy button.
 * @attr format-toggle - Shows the format toggle button.
 * @attr formatted - Shows the formatted text.
 * @attr streaming - Text is still arriving.
 * @attr max-height - CSS length limit for the code area.
 * @attr height - CSS length of the code area.
 * @slot header-start - Content after the language label.
 * @slot header-end - Extra header actions.
 * @slot status - Replaces the validation badge.
 * @slot footer - Content below the code.
 * @fires war-code-view-copy - Before copying; cancelable. detail: `{text, source}`.
 * @fires war-code-view-format-change - detail: `{formatted, ok, reason}`.
 * @fires war-code-view-diagnostics-change - detail: the merged diagnostics and counts.
 * @fires war-code-view-stream-end - detail: `{status, lines, length}`.
 * @fires war-code-view-truncated - The text exceeded `max-length`.
 * @fires war-code-view-render-error - A plugin threw or returned bad data.
 * @csspart base @csspart header @csspart language @csspart status @csspart button @csspart problems
 * @csspart scroller @csspart code @csspart line @csspart gutter @csspart line-number @csspart marker
 * @csspart text @csspart token @csspart notice @csspart footer
 * @cssprop --war-code-view-token-keyword
 * @cssprop --war-code-view-background
 */
export class WarCodeView extends CodeViewContentPropertiesBase {
  /** Version label used in the coexistence warning. */
  static readonly version = `token-contract ${codeView.TOKEN_CONTRACT_VERSION}`;
  /** Loaded when the find bar opens; `code-view/full` loads it up front. */
  static override features = defineFeatures({
    engine: { props: {}, load: () => import('./features/engine.js') },
    find: {
      props: { _findOpen: false },
      load: () => import('./features/find.js'),
    },
  });
  static override styles = [WarElement.styles, codeViewStyles];
  static override properties: PropertyDeclarations = {
    ...CodeViewContentPropertiesBase.properties,
    ...CodeViewAnnotationPropertiesBase.properties,
    ...CodeViewViewPropertiesBase.properties,
    ...CodeViewStatePropertiesBase.properties,
  };

  protected override willUpdate(changed: PropertyValues): void {
    return applyUpdateChanges(getCodeViewHost(this), changed);
  }

  override connectedCallback(): void {
    const host = getCodeViewHost(this);
    super.connectedCallback();
    applyEngineLoad(host);
    if (this.hasUpdated && host.rawLines.length === 0) this.requestUpdate();
    getChildSource(getCodeViewHost(this));
    this.childObserver = new MutationObserver(() =>
      getChildSource(getCodeViewHost(this)),
    );
    this.childObserver.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  private childObserver: MutationObserver | undefined;

  private engineRun: Promise<unknown> | undefined;

  /** Holds the first paint only when the engine decides which lines are shown. */
  protected override scheduleUpdate(): void | Promise<unknown> {
    if (this.hasUpdated || !isEngineNeededFirst(getCodeViewHost(this)))
      return super.scheduleUpdate();
    return Promise.resolve(this.engineRun).then(() => super.scheduleUpdate());
  }

  protected override firstUpdated(): void {
    this.hydrated = true;
  }

  protected override updated(changed: PropertyValues): void {
    const host = getCodeViewHost(this);
    const scroller = this.renderRoot.querySelector<HTMLElement>('.scroller');
    if (scroller) {
      const first = this.renderRoot.querySelector<HTMLElement>('.line');
      if (first && first.offsetHeight > 0) host.rowH = first.offsetHeight;
      const top = this.renderRoot.querySelector<HTMLElement>('.vtop');
      const bottom = this.renderRoot.querySelector<HTMLElement>('.vbottom');
      const row = getRowHeight(getCodeViewHost(this));
      if (top) top.style.blockSize = `${this._vStart * row}px`;
      if (bottom)
        bottom.style.blockSize = `${Math.max(0, host.rawLines.length - this._vEnd) * row}px`;
      syncOverflow(getCodeViewHost(this), scroller);
      if (this.follow && host.isPinned && changed.has('_rev'))
        scroller.scrollTop = scroller.scrollHeight;
    }
    if (changed.has('streaming') && !this.streaming && host.pendingStreamEnd) {
      const status = host.pendingStreamEnd;
      host.pendingStreamEnd = undefined;
      this.emit<WarCodeViewStreamEndDetail>('code-view-stream-end', {
        status,
        lines: host.rawLines.length,
        length: host.visible.length,
      });
      host.live.announce(
        formatCodeView(
          status === 'complete' ? host.msg.streamEnded : host.msg.streamFailed,
          {
            n: host.rawLines.length,
          },
        ),
      );
      applyValidationSchedule(getCodeViewHost(this));
    }
  }

  override disconnectedCallback(): void {
    const host = getCodeViewHost(this);
    super.disconnectedCallback();
    this.childObserver?.disconnect();
    clearTimeout(host.revealTimer);
    host.streamAbort?.abort();
    clearTimeout(host.frame);
    clearTimeout(host.validateTimer);
    clearTimeout(host.copyTimer);
    host.abort?.abort();
    host.workerRun++;
    host.workerInstance?.terminate();
    host.workerInstance = null;
    // Release the per-document memory; a reconnect rebuilds it (CODEV-A20-F07).
    host.tokenCache = { lines: [], states: [''] };
    host.rawLines = [];
    host.lineStarts = [];
    host.visible = '';
    host.foldKey = '';
    host.embKey = '';
  }

  protected override render(): TemplateResult {
    return renderTemplate(getCodeViewHost(this));
  }
}

/**
 * Registers `<war-code-view>`; a second definition from another bundle is skipped with a warning
 * that names both versions, instead of throwing (CODEV-A19-F12). Pass a scoped registry to let
 * two versions live in different shadow roots.
 */
export function registerWarCodeView(
  registry:
    | Pick<CustomElementRegistry, 'get' | 'define'>
    | undefined = globalThis.customElements,
  ctor: CustomElementConstructor = WarCodeView,
): { defined: boolean; skipped: boolean } {
  if (!registry) return { defined: false, skipped: false };
  const existing = registry.get('war-code-view');
  if (existing && existing !== ctor) {
    const v = (c: unknown): string =>
      String((c as { version?: string }).version ?? 'unknown');
    console.warn(
      `war-code-view is already defined (version ${v(existing)}); skipping the definition of version ${v(ctor)}.`,
    );
    return { defined: false, skipped: true };
  }
  if (!existing) registry.define('war-code-view', ctor);
  return { defined: !existing, skipped: false };
}

registerWarCodeView();

declare global {
  interface HTMLElementTagNameMap {
    'war-code-view': WarCodeView;
  }
}
