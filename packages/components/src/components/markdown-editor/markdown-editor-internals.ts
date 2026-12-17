import type { WarMarkdownEditor } from './war-markdown-editor.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { handleKeyDown, handleSourceKey } from './markdown-editor-keyboard.js';
import {
  handleDividerDown,
  handleDividerKey,
  handleDividerMove,
  handleDividerUp,
  handleFocusIn,
  handleFocusOut,
} from './markdown-editor-layout.js';
import {
  handlePreviewClick,
  handlePreviewDblClick,
} from './markdown-editor-preview.js';
import { handleRichInput, handleRichKey } from './markdown-editor-rich.js';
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
import { type MdPosition } from './md-ast.js';
import { MdHistory } from './md-history.js';
import { type MdBlock, type MdDocument } from './md-parse.js';
import { type MdContainerRenderer } from './md-render.js';

/** The private state of one markdown editor, created on first use. */
export class MarkdownEditorInternals {
  constructor(readonly element: WarMarkdownEditor) {}
  internalText = '';
  modeInternal: WarMarkdownEditorMode = 'source';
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
  syncing = false;
  observer: ResizeObserver | undefined;
  width = 0;
  focused = false;
  ready = false;
  initialised = false;
  lastSelectionKey = '';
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
  onPreviewClick = (event: MouseEvent): void =>
    handlePreviewClick(getMarkdownEditorHost(this.element), event);
  slugIds = new WeakMap<object, number>();
  slugSeq = 0;
  outlineKey: string | undefined;
  containers = new Map<string, MdContainerRenderer>();
  containerVersion = 0;
  adTypes: Record<string, { label: string; icon: string }> = {};
  adVersion = 0;
  frontKey: string | undefined;
  spanCache: { doc: MdDocument; map: Map<MdBlock, MdPosition> } | undefined;
  onPreviewDblClick = (event: MouseEvent): void =>
    handlePreviewDblClick(getMarkdownEditorHost(this.element), event);
  onRichInput = (): void =>
    handleRichInput(getMarkdownEditorHost(this.element));
  onRichKey = (event: KeyboardEvent): void =>
    handleRichKey(getMarkdownEditorHost(this.element), event);
  onDividerKey = (event: KeyboardEvent): void =>
    handleDividerKey(getMarkdownEditorHost(this.element), event);
  onDividerDown = (event: PointerEvent): void =>
    handleDividerDown(getMarkdownEditorHost(this.element), event);
  onDividerMove = (event: PointerEvent): void =>
    handleDividerMove(getMarkdownEditorHost(this.element), event);
  onDividerUp = (): void =>
    handleDividerUp(getMarkdownEditorHost(this.element));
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
