import type { WarMarkdownEditor } from './war-markdown-editor.js';
import type { MdRenderOptions } from './md-render-types.js';
import type { WarMarkdownEditorViewMode } from './markdown-editor-types.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { handleKeyDown, handleSourceKey } from './markdown-editor-keyboard.js';
import {
  handleFocusIn,
  handleFocusOut,
} from './markdown-editor-layout.js';
import {
  handlePreviewScroll,
  handleSourceScroll,
} from './markdown-editor-scroll.js';
import {
  handleBeforeInput,
  handleCompositionEnd,
  handleCompositionStart,
  handleInput,
} from './markdown-editor-source.js';
import { syncSelection } from './markdown-editor-selection.js';
import {
  type WarMarkdownEditorChangeOrigin,
  type WarMarkdownEditorMode,
  type WarMarkdownEditorPreviewStats,
  type WarMarkdownEditorSelection,
} from './markdown-editor-types.js';
import { createControlledAnswer } from '../../base/controlled-answer.js';
import { type MdPosition } from './md-ast.js';
import { MdHistory } from './md-history.js';
import type {
  WarMarkdownEditorCommand,
  WarMarkdownEditorCommandWrapper,
} from './markdown-editor-command-types.js';
import { type MdBlock, type MdDocument } from './md-parse.js';
import { type MdContainerRenderer } from './md-render.js';

/** The private state of one markdown editor, created on first use. */
export class MarkdownEditorInternals {
  constructor(readonly element: WarMarkdownEditor) {}
  internalText = '';
  /** Text shown while a controlled app has not answered it. */
  pending: string | undefined;
  readonly answer = createControlledAnswer<string>({
    wait: () => this.element.answerWait,
    revert: () => {
      this.pending = undefined;
      this.element.requestUpdate();
    },
  });
  modeInternal: WarMarkdownEditorViewMode = 'source';
  splitInternal = 0.5;
  sel: WarMarkdownEditorSelection = { start: 0, end: 0, direction: 'none' };
  scroll: { line: number; offset: number } | undefined;
  restore = false;
  history = new MdHistory();
  lastText = '';
  replaying = false;
  meta: { origin: WarMarkdownEditorChangeOrigin; group: string } | undefined;
  composing = false;
  compositionValue: string | undefined;
  escapeArmed = false;
  doc: MdDocument | undefined;
  docText = '';
  previewTimer: ReturnType<typeof setTimeout> | undefined;
  previewTextRendered: string | undefined;
  previewKey = '';
  richText: string | undefined;
  richSnapshots = new WeakMap<Element, string>();
  observer: ResizeObserver | undefined;
  width = 0;
  focused = false;
  ready = false;
  initialised = false;
  lastSelectionKey = '';
  /** True while the editor is taller than it is wide. */
  portrait = false;

  dragging = false;
  stats: WarMarkdownEditorPreviewStats | undefined;
  docDialectKey = '';
  parseMs = 0;
  parseKey: string | undefined;
  parseTimer: ReturnType<typeof setTimeout> | undefined;
  warnedPreset: unknown;
  parseCount = 0;
  announcedDialect: string | undefined;
  dialectAnnouncement = '';
  warnedModes = false;
  richStatus = '';
  toolbarLoad: 'pending' | 'failed' | undefined;
  /** The undo group that open commands write into. */
  commandGroup = '';
  /** Registered commands, by id. */
  commands = new Map<string, WarMarkdownEditorCommand>();
  /** What was put around a command, by id. */
  wrappers = new Map<string, WarMarkdownEditorCommandWrapper[]>();
  selectionDirty = false;
  onInput = (event: Event): void =>
    handleInput(getMarkdownEditorHost(this.element), event);
  onBeforeInput = (event: Event): void =>
    handleBeforeInput(getMarkdownEditorHost(this.element), event);
  onCompositionStart = (): void =>
    handleCompositionStart(getMarkdownEditorHost(this.element));
  onCompositionEnd = (event: Event): void =>
    handleCompositionEnd(getMarkdownEditorHost(this.element), event);
  syncSelection = (): void =>
    syncSelection(getMarkdownEditorHost(this.element));
  onSourceKey = (event: KeyboardEvent): void =>
    handleSourceKey(getMarkdownEditorHost(this.element), event);
  onKeyDown = (event: KeyboardEvent): void =>
    handleKeyDown(getMarkdownEditorHost(this.element), event);
  onSourceScroll = (): void =>
    handleSourceScroll(getMarkdownEditorHost(this.element));
  onPreviewScroll = (): void =>
    handlePreviewScroll(getMarkdownEditorHost(this.element));
  slugIds = new WeakMap<object, number>();
  slugSeq = 0;
  outlineKey: string | undefined;
  containers = new Map<string, MdContainerRenderer>();
  containerVersion = 0;
  /** What the theming code adds to every render. */
  renderOptions?: Partial<MdRenderOptions>;
  adTypes: Record<string, { label: string; icon: string }> = {};
  adVersion = 0;
  frontKey: string | undefined;
  spanCache: { doc: MdDocument; map: Map<MdBlock, MdPosition> } | undefined;
  onFocusIn = (event: FocusEvent): void =>
    handleFocusIn(getMarkdownEditorHost(this.element), event);
  onFocusOut = (event: FocusEvent): void =>
    handleFocusOut(getMarkdownEditorHost(this.element), event);
}

const INTERNALS = new WeakMap<object, MarkdownEditorInternals>();

/** Gets the private state of an element, creating it on first use. */
export function getMarkdownEditorInternals(
  element: object,
): MarkdownEditorInternals {
  let record = INTERNALS.get(element);
  if (!record) {
    record = new MarkdownEditorInternals(element as WarMarkdownEditor);
    INTERNALS.set(element, record);
  }
  return record;
}
