import { handlePanelCall } from './date-time-picker-panel-loader.js';
import type { DateTimeChangeSource } from '@warlockcode/warui-core/datetime/model';
import { handleCausedOpen, handleCloseKey } from './date-time-picker-keyboard-open.js';
import { syncRefresh } from './date-time-picker-form-state.js';
import { formatMs } from './date-time-picker-formatting.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleRtlSign } from './date-time-picker-popup-position.js';
import { handleEnsureEditor, syncEditor } from './date-time-picker-segment-editor.js';
import { handleEndWaiting, handleLeaveWaiting, isEndingKey, isWaitingDigit } from './date-time-picker-segment-wait.js';
import { handleSegmentName } from './date-time-picker-segment-speech.js';
import { getSegmented } from './date-time-picker-segments.js';
import { handleInvalidBlur } from './date-time-picker-text-input.js';
import { applyText, handleTriggers, handleWallFromParts } from './date-time-picker-wall-time.js';
import { snapToStep } from './range-more.js';

/** Executes executeKeyAction for WarDateTimePicker. */
export function handleExecuteKeyAction(host: DateTimePickerHost, key: string, modifiers: { shift?: boolean; ctrl?: boolean; alt?: boolean } = {},): boolean {
  const cell = host.renderRoot.querySelector<HTMLElement>('[data-cell]');
  if (!cell)
    return handlePanelCall(host, () => handleExecuteKeyAction(host, key, modifiers));
  const event = new KeyboardEvent('keydown', {
    key,
    shiftKey: !!modifiers.shift,
    ctrlKey: !!modifiers.ctrl,
    altKey: !!modifiers.alt,
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  cell.dispatchEvent(event);
  return event.defaultPrevented;
}

/** Executes afterSegmentEdit for WarDateTimePicker. */
export function handleAfterSegmentEdit(host: DateTimePickerHost, source: DateTimeChangeSource): void {
  const e = host.editor;
  const model = host.model;
  if (!e || !model) return;
  host.segDirty = true;
  const text = e.text();
  host.emit('input-change', { text });
  host.emit('partial-change', { partial: e.partial(), complete: e.complete });
  if (e.empty && model.ms !== null) {
    model.input(null, { source, text: '' });
  } else if (e.complete) {
    const wall = handleWallFromParts(host, e.parts());
    if (wall !== 'bad' && wall !== undefined) {
      host.applyWall(wall, source, text);
      const t = handleTriggers(host);
      if (t === undefined || t.includes('complete')) model.commit();
    } else model.inputInvalid(text, 'impossible-date');
  }
  syncRefresh(host);
  host.segTick++;
}

/** Executes typeSegmentChar for WarDateTimePicker. */
export function handleTypeSegmentChar(host: DateTimePickerHost, char: string): void {
  const e = handleEnsureEditor(host);
  if (!e || host.locked || !host.inputEditable || !host.allowTyping) return;
  if (handleLeaveWaiting(host, e, char)) return;
  const before = e.active;
  const out = e.type(char);
  if (isWaitingDigit(host, e, before, char, out.advanced)) e.focus(before);
  if (out.advanced || e.active !== before) host.pendingSegmentFocus = true;
  if (out.changed) {
    const kind = e.segments[before]?.kind;
    host.emit('segment-change', { segment: kind, partial: e.partial() });
    host.say('segment', {
      name: handleSegmentName(host, kind),
      value: e.segmentText(before),
    });
    handleAfterSegmentEdit(host, 'typing');
  } else host.segTick++;
}

/** Handles selectSegmentText callback for WarDateTimePicker. */
export function handleSelectSegmentText(host: DateTimePickerHost, event: FocusEvent): void {
  const node = event.currentTarget as HTMLElement;
  const range = node.ownerDocument.createRange();
  range.selectNodeContents(node);
  const selection = node.ownerDocument.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

type SegmentEditor = NonNullable<ReturnType<typeof handleEnsureEditor>>;

/** Moves to the next or previous segment on Tab when enabled. */
function handleSegmentTab(host: DateTimePickerHost, editor: SegmentEditor, event: KeyboardEvent): void {
  if (host.tabNavigatesSegments && editor.move(event.shiftKey ? -1 : 1)) {
    event.preventDefault();
    host.pendingSegmentFocus = true;
    host.segTick++;
  }
}

/**
 * The segment drawn beside this one, as laid out on screen; null at the edge,
 * undefined where nothing is laid out and the order has to be assumed.
 */
function getVisualNeighbour(current: HTMLElement, right: boolean): number | null | undefined {
  const drawn = [...(current.parentElement?.querySelectorAll<HTMLElement>('[data-index]') ?? [])]
    .filter((segment) => segment.getBoundingClientRect().width > 0)
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const at = drawn.indexOf(current);
  if (at < 0) return undefined;
  const next = drawn[at + (right ? 1 : -1)];
  return next ? Number(next.dataset['index']) : null;
}

/** Moves between segments with the left and right arrows. */
function handleSegmentArrow(host: DateTimePickerHost, editor: SegmentEditor, event: KeyboardEvent): void {
  const visual = host.segmentNavigation !== 'logical' && host.keyboardMode !== 'logical';
  const right = event.key === 'ArrowRight';
  const index = visual ? getVisualNeighbour(event.currentTarget as HTMLElement, right) : undefined;
  const forward = right !== (visual && handleRtlSign(host) < 0);
  event.preventDefault();
  const isMoved = index === undefined ? editor.move(forward ? 1 : -1) : index !== null && editor.focus(index);
  if (isMoved) host.pendingSegmentFocus = true;
  host.segTick++;
}

/** Home and End go to the first and last segment. */
function handleSegmentEdge(host: DateTimePickerHost, editor: SegmentEditor, event: KeyboardEvent): void {
  event.preventDefault();
  const editable = editor.editable();
  const index = event.key === 'Home' ? editable[0] : editable.at(-1);
  if (index !== undefined && editor.focus(index)) host.pendingSegmentFocus = true;
  host.segTick++;
}

/** Makes the next page step the one of `segmentLargeStep`; false when the segment has none. */
function handleLargeStep(host: DateTimePickerHost, kind: string): boolean {
  const asked = host.segmentLargeStep;
  const size = typeof asked === 'number' ? asked : asked?.[kind];
  if (size) handleEnsureEditor(host, { [kind]: size });
  return !!size;
}

/** Steps the active segment with the up, down and page keys. */
function handleSegmentStep(host: DateTimePickerHost, editor: SegmentEditor, event: KeyboardEvent): void {
  event.preventDefault();
  if (host.locked) return;
  const key = event.key;
  const kind = editor.segments[editor.active]?.kind;
  const large = event.shiftKey && key.startsWith('Arrow') && !!kind && handleLargeStep(host, kind);
  if (editor.step(key === 'ArrowUp' || key === 'PageUp' ? 1 : -1, large || key.startsWith('Page'))) {
    host.emit('segment-change', { segment: kind, partial: editor.partial() });
    host.say('segment', {
      name: handleSegmentName(host, kind),
      value: editor.segmentText(editor.active),
    });
    handleAfterSegmentEdit(host, 'selection');
  } else host.segTick++;
}

/** Clears the active segment, or all of them, with Backspace and Delete. */
function handleSegmentErase(host: DateTimePickerHost, editor: SegmentEditor, event: KeyboardEvent): void {
  event.preventDefault();
  if (host.locked) return;
  if (
    event.key === 'Backspace' &&
    event.ctrlKey &&
    host.clearAllShortcut === 'ctrl-backspace'
  ) {
    editor.clearAll();
    host.pendingSegmentFocus = true;
    handleAfterSegmentEdit(host, 'typing');
    return;
  }
  const kind = editor.segments[editor.active]?.kind;
  const result = editor.backspace();
  if (result === 'cleared') {
    host.emit('segment-change', { segment: kind, partial: editor.partial() });
    handleAfterSegmentEdit(host, 'typing');
  } else if (result === 'moved') {
    host.pendingSegmentFocus = true;
    host.segTick++;
  }
}

/** Types a printable character into the active segment. */
function handleSegmentChar(host: DateTimePickerHost, event: KeyboardEvent): void {
  event.preventDefault();
  if (/\d|\p{L}/u.test(event.key) || !host.separatorAdvances)
    handleTypeSegmentChar(host, event.key);
  else if (host.separatorAdvances) handleTypeSegmentChar(host, event.key);
}

/** Handles onSegmentKey callback for WarDateTimePicker. */
export function handleSegmentKey(host: DateTimePickerHost, event: KeyboardEvent): void {
  const e = handleEnsureEditor(host);
  if (!e || host.off) return;
  const index = Number((event.currentTarget as HTMLElement).dataset['index']);
  if (!Number.isNaN(index) && e.active !== index) e.focus(index);
  const key = event.key;
  if (isEndingKey(key)) handleEndWaiting(host);
  if (handleCloseKey(host, event)) return;
  if (event.altKey && key === 'ArrowDown' && host.openOnKey) {
    event.preventDefault();
    handleCausedOpen(host, 'keyboard', () => host.show());
  } else if (key === 'Home' || key === 'End') handleSegmentEdge(host, e, event);
  else if (key === 'Tab') handleSegmentTab(host, e, event);
  else if (key === 'ArrowLeft' || key === 'ArrowRight')
    handleSegmentArrow(host, e, event);
  else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(key))
    handleSegmentStep(host, e, event);
  else if (key === 'Backspace' || key === 'Delete')
    handleSegmentErase(host, e, event);
  else if (key === 'Enter') {
    event.preventDefault();
    handleCommitSegments(host);
  } else if (key === 'Escape') {
    if (host.escapeReverts && host.segDirty) {
      event.preventDefault();
      handleRevertEdits(host);
    }
  } else if (key.length === 1 && !event.ctrlKey && !event.metaKey)
    handleSegmentChar(host, event);
}

/** Executes commitSegments for WarDateTimePicker. */
export function handleCommitSegments(host: DateTimePickerHost): void {
  const model = host.model;
  const e = host.editor;
  if (!model || !e) return;
  const minute = e.partial()['minute'];
  if (
    host.snapTypedToStep === 'reject' &&
    host.minuteStep &&
    typeof minute === 'number' &&
    snapToStep(minute, host.minuteStep, 'reject') === undefined
  ) {
    host.emit('parse-error', { text: e.text(), reason: 'off-step' });
    host.say('error', { text: e.text() });
    syncRefresh(host);
    return;
  }
  const t = handleTriggers(host);
  if (t === undefined || t.includes('enter')) {
    if (model.commit())
      host.say('commit', { text: formatMs(host, model.displayMs) });
  }
  syncRefresh(host);
}

/** Handles onSegmentBlur callback for WarDateTimePicker. */
export function handleSegmentBlur(host: DateTimePickerHost, event: FocusEvent): void {
  const group = event.currentTarget as HTMLElement | null;
  const next = event.relatedTarget as Node | null;
  if (group && next && group.contains(next)) return;
  handleEndWaiting(host);
  handleBlur(host);
}

/** Executes revertEdits for WarDateTimePicker. */
export function handleRevertEdits(host: DateTimePickerHost): void {
  const model = host.model;
  if (!model) return;
  model.revert();
  host.editing = undefined;
  syncEditor(host);
  host.emit('reverted', { value: model.getValue() });
  host.say('reverted');
  syncRefresh(host);
}

/** Executes handleBlur for WarDateTimePicker. */
export function handleBlur(host: DateTimePickerHost): void {
  const model = host.model;
  if (host.locked || !model) return;
  const t = handleTriggers(host);
  const text = getSegmented(host) ? host.editor?.text() : host.editing;
  if (
    getSegmented(host) &&
    host.editor &&
    host.segDirty &&
    !host.editor.complete
  ) {
    if (host.editor.empty) {
      model.input(null, { source: 'typing', text: '' });
    } else if (host.allowPartialOnBlur || host.allowPartial === true) {
      syncRefresh(host);
      return;
    } else if (host.allowPartial === false) {
      model.input(null, { source: 'typing', text: '' });
    } else handleInvalidBlur(host, text ?? '');
  } else if (!getSegmented(host) && text !== undefined) {
    const ok = applyText(host, text, 'typing', true);
    if (!ok) handleInvalidBlur(host, text);
  }
  if (t === undefined || t.includes('blur')) {
    if (model.commit())
      host.say('commit', { text: formatMs(host, model.displayMs) });
  }
  host.editing = undefined;
  if (model.invalid === undefined || host.invalidOnBlur !== 'keep')
    syncEditor(host);
  syncRefresh(host);
}
