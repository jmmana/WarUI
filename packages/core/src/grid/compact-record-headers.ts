export type WarGridRecordHeaderMode = 'full' | 'compact';

/** Compact header labels for multi-row records: one label per record cell, shortened to maxChars. */
export function getGridCompactHeaderLabel(label: string, maxChars = 6): string {
  if (label.length <= maxChars) return label;
  const initials = label
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
  return initials.length >= 2 && initials.length <= maxChars
    ? initials
    : `${label.slice(0, maxChars - 1)}…`;
}

/** Header mode controller that notifies on change. */
export function createGridRecordHeaderMode(
  initial: WarGridRecordHeaderMode,
  onChange?: (m: WarGridRecordHeaderMode) => void,
) {
  let mode = initial;
  return {
    get mode() {
      return mode;
    },
    set(next: WarGridRecordHeaderMode) {
      if (next !== mode) {
        mode = next;
        onChange?.(mode);
      }
    },
  };
}
