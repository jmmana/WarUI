import { type MdExtensionName, mdNormalizeEol } from './md-parse.js';
import { mdAstSchemaVersion } from './md-ast.js';
import type { PropertyValues } from 'lit';
import { MarkdownEditorFrameBase } from './markdown-editor-base-frame-properties.js';
import { WarElement } from '../../base/war-element.js';
import type { WarMarkdownEditorDialectPreset } from './markdown-editor-types.js';
import { updateForm } from './markdown-editor-form.js';
import { applyParseSchedule } from './markdown-editor-dialect.js';
import { applyUpdateChanges } from './markdown-editor-update.js';
import { applyViewRestore } from './markdown-editor-scroll.js';
import {
  defineFeatures,
  loadFeature,
} from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { updateLayout } from './markdown-editor-layout.js';
import { loadTypingFeature } from './markdown-editor-touch-load.js';
import { syncSource } from './markdown-editor-source.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type * as ViewsFeature from './features/views.js';
import type * as ThemingFeature from './features/theming.js';
import type { WarMarkdownEditorPreviewRenderers } from './markdown-editor-preview-renderers.js';
import { mdStyles } from './md-styles.js';
import { render as renderTemplate } from './markdown-editor-template.js';

export type * from './markdown-editor-public-types.js';
export {
  warMarkdownEditorModes,
  warMarkdownEditorDefaultBindings,
} from './markdown-editor-constants.js';

/** The theming properties; setting any of them loads the theming code. */
const looks = {
  theme: { reflect: true },
  variant: { reflect: true },
  density: { reflect: true },
  enableGitHubAlerts: { type: Boolean, attribute: 'enable-github-alerts' },
  previewRenderers: { attribute: false },
  previewTheme: { reflect: true, attribute: 'preview-theme' },
  codeTheme: { reflect: true, attribute: 'code-theme' },
};

/**
 * A markdown editor with source, rich, split-preview and preview-only modes.
 * The value is always markdown; every rendered view is sanitised.
 *
 * @tag war-markdown-editor
 * @fires {CustomEvent} war-change - The markdown value changed (detail: value, previousValue, origin).
 * @fires {CustomEvent} war-input - Text was typed, including mid-composition.
 * @fires {CustomEvent} war-selectionchange - The selection changed.
 * @fires {CustomEvent} war-focus - Focus entered the editor as a whole.
 * @fires {CustomEvent} war-blur - Focus left the editor as a whole.
 * @fires {CustomEvent} war-ready - First render finished.
 * @fires {CustomEvent} war-beforemodechange - Cancelable; a mode switch is about to happen.
 * @fires {CustomEvent} war-modechange - The mode changed or a controlled mode change was requested (detail: mode, previous, source, reason).
 * @fires {CustomEvent} war-parse - The document was parsed after a settled change (detail: durationMs, blocks, length, dialect).
 * @fires {CustomEvent} war-dialectchange - The dialect preset or extension overrides changed (detail: preset, extensions, enabled, previous).
 * @fires {CustomEvent} war-tasktoggle - A task checkbox was toggled (detail: line, checked, text).
 * @fires {CustomEvent} war-linkcreate - A bare URL, www host or email address became a link (detail: href, text, kind).
 * @fires {CustomEvent} war-htmlsanitized - The preview removed unsafe HTML (detail: removed, each with kind, name, line and column).
 * @fires {CustomEvent} war-outlinechange - The heading outline changed after a parse (detail: outline).
 * @fires {CustomEvent} war-frontmatterchange - The front matter changed after a parse (detail: frontMatter).
 * @fires {CustomEvent} war-previewactivate - Cancelable; a place in the preview was chosen (detail: element, range, line, column).
 * @fires {CustomEvent} war-previewschedule - A debounced or idle render was planned (detail: delayMs).
 * @fires {CustomEvent} war-previewstart - A preview render began (detail: reason, version).
 * @fires {CustomEvent} war-previewerror - A preview render failed; the last preview stays (detail: error, value, reason, version).
 * @fires {CustomEvent} war-previewrender - The preview was rendered (detail: duration and block stats, reason, version).
 * @fires {CustomEvent} war-exportwarning - getPreviewHtml() could not embed some pictures (detail: urls).
 * @fires {CustomEvent} war-linkclick - Cancelable; a link in the preview was activated.
 * @fires {CustomEvent} war-editattempt - An edit was refused because the editor is read-only.
 * @fires {CustomEvent} war-splitratiochange - The split divider was moved and released.
 * @fires {CustomEvent} war-splitratioinput - The split divider is moving.
 * @fires {CustomEvent} war-previewscrollsync - A pane followed the other (detail: origin, line, top).
 * @fires {CustomEvent} war-scrollsyncchange - The scroll lock or direction changed (detail: locked, direction).
 * @fires {CustomEvent} war-layoutchange - The split layout changed (detail: layout, previous, reason: api or responsive).
 * @fires {CustomEvent} war-historychange - The undo history changed.
 * @fires {CustomEvent} war-shortcut - Cancelable; a keyboard shortcut is about to run.
 * @fires {CustomEvent} war-viewstatechange - The view state changed.
 * @fires {CustomEvent} war-performancemark - A local timing mark.
 * @fires {CustomEvent} war-beforecommand - Cancelable; a command is about to run (detail: id, args, source).
 * @fires {CustomEvent} war-aftercommand - A command ran or was refused (detail: id, args, source, result, durationMs).
 * @fires {CustomEvent} war-commanderror - A command threw; the text was put back (detail: id, error).
 * @fires {CustomEvent} war-activestatechange - The pressed state of a toggle command changed (detail: states).
 * @fires {CustomEvent} war-toolbarwarning - A toolbar item was skipped (detail: id, reason).
 * @fires {CustomEvent} war-overflowchange - The items in the More menu changed (detail: ids).
 * @fires {CustomEvent} war-compositionstart - IME composition started.
 * @fires {CustomEvent} war-compositionend - IME composition ended.
 * @fires {CustomEvent} war-find-change - The search changed (detail: open, query, options, total, current, error, match).
 * @fires {CustomEvent} war-replace - Matches were replaced (detail: count, query, replacement).
 * @fires {CustomEvent} war-mode-change - The view changed (detail: mode).
 * @fires {CustomEvent} war-split-resize - The opted-in divider moved (detail: ratio, commit).
 * @fires {CustomEvent} war-height-resize - The grip changed the height (detail: height).
 * @fires {CustomEvent} war-fullscreen-change - Fullscreen was entered or left (detail: fullscreen).
 * @fires {CustomEvent} war-outline-toggle - The outline opened or closed (detail: open).
 * @slot status-start - Before the figures of the status bar.
 * @slot status-end - After the figures of the status bar.
 * @csspart base - The outer container.
 * @csspart workspace - The room the panes share.
 * @csspart source-pane - The pane of the markdown source.
 * @csspart preview-pane - The pane of the preview.
 * @csspart status-bar - The character count.
 * @csspart find-bar - The find and replace bar (also `find`).
 * @csspart find - The find and replace bar.
 * @csspart outline - The outline of the headings.
 * @csspart goto - The go to line bar.
 * @csspart toolbar - The formatting toolbar.
 * @csspart toolbar-button - One toolbar button.
 * @csspart modes - The mode switcher.
 * @csspart mode - One mode button.
 * @csspart source - The source textarea.
 * @csspart rich - The rich editing surface.
 * @csspart preview - The rendered preview.
 * @csspart divider - The split divider.
 */
export class WarMarkdownEditor extends MarkdownEditorFrameBase {
  static formAssociated = true;
  // Lit inherits the parents' declarations; repeating them would replace their accessors.
  static override properties = looks as typeof looks &
    typeof MarkdownEditorFrameBase.properties;

  /** The colours. Unset, the page's tokens only; `auto` also follows `data-theme`, `.dark` and the system. */
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast' | undefined;
  /** The frame: `default`, `bordered`, `borderless` or `elevated`. */
  declare variant:
    'default' | 'bordered' | 'borderless' | 'elevated' | undefined;
  /** The spacing; unset, it follows `war-ui-config`, then `comfortable`. */
  declare density: 'compact' | 'comfortable' | undefined;
  /** Turns `> [!NOTE]` quotes into callouts whatever the dialect. */
  declare enableGitHubAlerts: boolean | undefined;
  /** Own HTML for preview nodes, by node type; it is sanitized. */
  declare previewRenderers: WarMarkdownEditorPreviewRenderers | undefined;
  /** The prose style of the preview and rich panes. */
  declare previewTheme:
    'default' | 'github' | 'editorial' | 'compact' | undefined;
  /** The code block colours; `auto` (the default) follows the theme. */
  declare codeTheme:
    'auto' | 'github-light' | 'github-dark' | 'monokai' | 'nord' | undefined;

  /**
   * The style sheet of `.preview` around getHtml(). The first call starts loading
   * its code and returns an empty string: await updateComplete and call again.
   */
  getPreviewCSS(): string {
    return (
      this.feature<typeof ThemingFeature>('theming')?.getPreviewCSS(this) ??
      (void loadFeature(this, 'theming'), '')
    );
  }

  static override styles = [WarElement.styles, ...mdStyles];
  /** Loaded when first needed; `markdown-editor/full` loads them up front. */
  static override features = defineFeatures({
    find: { props: {}, load: () => import('./features/find.js') },
    navigate: {
      props: { showOutline: false },
      load: () => import('./features/navigate.js'),
    },
    commands: {
      props: {},
      load: () => import('./features/commands.js'),
    },
    help: {
      props: { helpOpen: false },
      load: () => import('./features/help.js'),
    },
    highlighting: {
      props: { sourceHighlighting: false },
      load: () => import('./features/highlighting.js'),
    },
    toolbar: {
      props: ['toolbar'],
      load: () => import('./features/toolbar.js'),
    },
    frame: {
      props: [
        'viewButtons',
        'layoutShortcuts',
        'resizableSplit',
        'autoResize',
        'height',
        'minHeight',
        'maxHeight',
        'resizableHeight',
        'fullscreen',
        'stickyToolbar',
        'maxContentWidth',
        'outlinePosition',
        'showStatusBar',
        'mobileToolbar',
      ],
      load: () => import('./features/frame.js'),
    },
    export: {
      props: {},
      load: () => import('./features/export.js'),
    },
    typing: { props: {}, load: () => import('./features/typing.js') },
    theming: {
      props: Object.keys(looks),
      load: () => import('./features/theming.js'),
    },
    views: {
      props: { mode: undefined, defaultMode: 'source' },
      load: () => import('./features/views.js'),
    },
  });

  readonly internals: ElementInternals | undefined;
  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
  }

  /** The CommonMark spec version the core targets. */
  static readonly commonmarkVersion = '0.31.2';
  get commonmarkVersion(): string {
    return WarMarkdownEditor.commonmarkVersion;
  }

  /** The named presets and the extensions each one enables. */
  static readonly dialectPresets: Readonly<
    Record<WarMarkdownEditorDialectPreset, readonly MdExtensionName[]>
  > = Object.freeze({
    commonmark: [],
    gfm: ['tables', 'taskLists', 'strikethrough', 'autolinks', 'footnotes'],
    extended: [
      'tables',
      'taskLists',
      'strikethrough',
      'autolinks',
      'footnotes',
      'definitionLists',
      'admonitions',
      'frontMatter',
      'abbreviations',
      'containers',
    ],
  });
  get dialectPresets(): typeof WarMarkdownEditor.dialectPresets {
    return WarMarkdownEditor.dialectPresets;
  }

  // ------------------------------------------------------------ lifecycle

  override connectedCallback(): void {
    const internals = getMarkdownEditorInternals(this);
    super.connectedCallback();
    if (!internals.initialised) {
      internals.internalText = mdNormalizeEol(this.defaultValue ?? '');
      internals.modeInternal = this.defaultMode ?? 'source';
      internals.splitInternal = this.defaultSplitRatio ?? 0.5;
      internals.initialised = true;
      internals.history.reset({
        text: this.text,
        start: 0,
        end: 0,
      });
      internals.lastText = this.text;
      const vs = this.initialViewState;
      if (vs) this.restoreViewState(vs);
    }
    // Moved in the page: it was ready before, and may have work left.
    internals.ready = this.hasUpdated;
    if (this.hasUpdated) this.requestUpdate();
    loadTypingFeature(this);
    // A provider's density is an option too.
    if (this.closest('war-ui-config')) void loadFeature(this, 'theming');
    this.addEventListener('focusin', internals.onFocusIn);
    this.addEventListener('focusout', internals.onFocusOut);
    if (typeof ResizeObserver !== 'undefined') {
      internals.observer = new ResizeObserver((entries) => {
        const { width: w = 0, height: h = 0 } = entries[0]?.contentRect ?? {};
        const portrait = h > w;
        if (w !== internals.width || portrait !== internals.portrait) {
          internals.width = w;
          internals.portrait = portrait;
          updateLayout(getMarkdownEditorHost(this), 'responsive');
        }
      });
      internals.observer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    const internals = getMarkdownEditorInternals(this);
    super.disconnectedCallback();
    this.removeEventListener('focusin', internals.onFocusIn);
    this.removeEventListener('focusout', internals.onFocusOut);
    internals.observer?.disconnect();
    clearTimeout(internals.previewTimer);
    clearTimeout(internals.parseTimer);
    internals.ready = false;
    internals.answer.clear();
  }

  override willUpdate(changed: PropertyValues): void {
    return applyUpdateChanges(getMarkdownEditorHost(this), changed);
  }

  override firstUpdated(): void {
    getMarkdownEditorInternals(this).ready = true;
    updateLayout(getMarkdownEditorHost(this));
    updateForm(getMarkdownEditorHost(this));
    // The first picture only kept the toolbar's space.
    if (this.toolbar) this.requestUpdate();
    this.emit('ready', { mode: this.currentMode });
  }

  override updated(changed: PropertyValues): void {
    const internals = getMarkdownEditorInternals(this);
    syncSource(getMarkdownEditorHost(this));
    const mode = this.currentMode;
    const views = this.feature<typeof ViewsFeature>('views');
    views?.renderRich(getMarkdownEditorHost(this), mode);
    views?.renderPreview(getMarkdownEditorHost(this), changed);
    applyParseSchedule(getMarkdownEditorHost(this));
    // A view that is still loading restores its scroll once it has rendered.
    if (internals.restore && (mode === 'source' || views)) {
      internals.restore = false;
      applyViewRestore(getMarkdownEditorHost(this));
    }
    if (
      changed.has('splitOrientation') ||
      changed.has('narrowFallback') ||
      changed.has('narrowBreakpoint') ||
      changed.has('mode') ||
      changed.has('responsiveMode') ||
      changed.has('mobileBreakpoint')
    )
      updateLayout(getMarkdownEditorHost(this));
    updateForm(getMarkdownEditorHost(this));
    internals.replaying = false;
  }

  override render() {
    return renderTemplate(getMarkdownEditorHost(this));
  }

  /** The AST schema version; it changes only for breaking changes to the AST shape. */
  static readonly astSchemaVersion = mdAstSchemaVersion;
  get astSchemaVersion(): number {
    return mdAstSchemaVersion;
  }
}

defineWarElement('markdown-editor', WarMarkdownEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-markdown-editor': WarMarkdownEditor;
  }
}
