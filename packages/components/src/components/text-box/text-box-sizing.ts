import type * as Multiline from './features/multiline.js';
import { lineAt, lineCount, type WarTextBoxSize } from './text-box-multiline.js';
import type { TextBoxHost } from './text-box-host.js';
import type { WarTextBox } from './war-text-box.js';

/** Executes getWrappedValue for WarTextBox. */
export function getWrappedValue(host: TextBoxHost): string {
  return (
    host.feature<typeof Multiline>('multiline')?.hardWrap(
      host.text,
      host.wrapColumn,
    ) ?? host.text
  );
}

/** Executes getLineCount for WarTextBox. */
export function getLineCount(host: TextBoxHost): number {
  return lineCount(host.text);
}

/** Executes getCaretLine for WarTextBox. */
export function getCaretLine(host: TextBoxHost): number {
  return lineAt(host.text, host.getSelection().start);
}

/** Executes getVisualRowCount for WarTextBox. */
export function getVisualRowCount(host: TextBoxHost): number {
  return host.metrics?.rows ?? host.getLineCount();
}

/** Executes getSize for WarTextBox. */
export function getSize(host: TextBoxHost): WarTextBoxSize {
  const area = host.inputElement;
  return {
    width: parseFloat(area?.style.width ?? '') || (area?.offsetWidth ?? 0),
    height: parseFloat(area?.style.height ?? '') || (area?.offsetHeight ?? 0),
  };
}

/** Executes setSize for WarTextBox. */
export function setSize(host: TextBoxHost, size: Partial<WarTextBoxSize>): void {
  const area = host.inputElement;
  if (!area || !host.multiline) return;
  if (size.width !== undefined) {
    area.style.flex = 'none';
    area.style.width = `${Math.max(48, size.width)}px`;
  }
  if (size.height !== undefined)
    area.style.height = `${Math.max(24, size.height)}px`;
}

/** Executes resetSize for WarTextBox. */
export function resetSize(host: TextBoxHost): void {
  host.inputElement?.removeAttribute('style');
  host.measure();
}

/** Executes measure for WarTextBox. */
export function measure(host: TextBoxHost): void {
  const area = host.inputElement as unknown as HTMLTextAreaElement | null;
  const grow = host.feature<typeof Multiline>('multiline')?.grow;
  if (!area || !host.multiline || !host.autoGrow || !grow) return;
  const next = grow(area, {
    minRows: host.minRows ?? host.rows,
    maxRows: host.maxRows,
    autoShrink: !host.noShrink,
    sizeToPlaceholder: host.sizeToPlaceholder,
  });
  const last = host.metrics;
  host.metrics = next;
  if (next.height !== last?.height)
    host.emit('height-change', { height: next.height });
  if (next.overflowing !== Boolean(last?.overflowing))
    host.emit('overflow-change', { overflowing: next.overflowing });
  if (next.lines !== (last?.lines ?? 1))
    host.emit('line-count-change', { lines: next.lines });
}

/** Executes scheduleMeasure for WarTextBox. */
export function scheduleMeasure(host: TextBoxHost): void {
  if (host.frame || !host.multiline || !host.autoGrow) return;
  host.frame = requestAnimationFrame(() => {
    host.frame = 0;
    host.measure();
  });
}
