import type { DateTimePickerHost } from './date-time-picker-host.js';
import { distributeFragment } from './range-more.js';
import { parseText } from './date-time-picker-text-parsing.js';
import { handleEnsureEditor, syncEditor } from './date-time-picker-segment-editor.js';
import { handleTypeSegmentChar } from './date-time-picker-segment-editing.js';
import { syncRefresh } from './date-time-picker-form-state.js';
import { getSegmented } from './date-time-picker-segments.js';

/** Executes pasteText for WarDateTimePicker. */
export function handlePasteText(host: DateTimePickerHost, text: string): boolean {
  if (host.locked || !host.model || host.pasteMode === 'disabled') {
    host.emit('paste-rejected', { text, reason: 'disabled' });
    return false;
  }
  const parsed = parseText(host, text);
  if (parsed === 'empty' || 'reason' in parsed) {
    host.emit('paste-rejected', {
      text,
      reason: parsed === 'empty' ? 'empty' : parsed.reason,
    });
    host.say('error', { text });
    return false;
  }
  host.applyWall(parsed.wall, 'typing', text);
  host.model.commit();
  host.emit('paste', { text, format: host.parsedWith });
  host.editing = undefined;
  syncEditor(host);
  syncRefresh(host);
  return true;
}

/** Handles onPaste callback for WarDateTimePicker. */
export function handlePaste(host: DateTimePickerHost, event: ClipboardEvent): void {
  if (host.pasteMode === 'insert' && host.inputMode !== 'segments') return;
  event.preventDefault();
  const text = event.clipboardData?.getData('text') ?? '';
  if (host.pasteMode === 'insert') {
    for (const c of text) handleTypeSegmentChar(host, c);
    return;
  }
  if (getSegmented(host) && handlePasteFragment(host, text)) return;
  host.pasteText(text);
}

/** Executes pasteFragment for WarDateTimePicker. */
export function handlePasteFragment(host: DateTimePickerHost, text: string): boolean {
  const e = handleEnsureEditor(host);
  if (!e || host.locked || !/^\d[\d\s/.\-]*$/.test(text.trim())) return false;
  const parsed = parseText(host, text);
  if (parsed !== 'empty' && !('reason' in parsed)) return false;
  const order = e.segments
    .map((s) => s.kind)
    .filter(
      (k): k is 'year' | 'month' | 'day' =>
        k === 'year' || k === 'month' || k === 'day',
    );
  const focused = e.segments[e.active]?.kind;
  const from = Math.max(
    0,
    order.indexOf(focused as 'year' | 'month' | 'day'),
  );
  const values = distributeFragment(text, order, from);
  const kinds = order.filter((k) => values[k] !== undefined);
  if (!kinds.length) return false;
  for (const kind of kinds) {
    e.focusKind(kind);
    const digits = String(values[kind]).padStart(
      kind === 'year' ? 4 : 2,
      '0',
    );
    for (const c of digits) handleTypeSegmentChar(host, c);
  }
  host.emit('paste', { text, fragment: kinds });
  return true;
}

/** Copies the field's text without the direction marks and isolates it may carry. */
export function handleCopy(event: ClipboardEvent): void {
  const input = event.target as HTMLInputElement;
  const text = input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0);
  const clean = text.replace(/[\u200e\u200f\u061c\u2066-\u2069]/g, '');
  if (clean === text || !event.clipboardData) return;
  event.clipboardData.setData('text/plain', clean);
  event.preventDefault();
}
