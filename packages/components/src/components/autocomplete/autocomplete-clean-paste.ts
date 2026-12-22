import type { AutocompleteHost } from './autocomplete-host.js';
import type { AutoCompletePasteOptions } from './autocomplete-security.js';
import { getAutoCompleteSanitizePaste } from './autocomplete-security.js';

/** Cleans pasted text; `null` means the paste was cancelled. */
export function computeCleanPaste(host: AutocompleteHost, raw: string): string | null {
  const opts: AutoCompletePasteOptions = {
    ...(host.maxQueryLength !== undefined
      ? { maxLength: host.maxQueryLength }
      : {}),
    ...host.sanitizePaste,
    singleLine: !host.multiple || host.sanitizePaste?.singleLine !== false,
  };
  const res = getAutoCompleteSanitizePaste(raw, opts);
  if (res.notes.length > 0)
    host.emit('paste-sanitized', { notes: res.notes });
  return res.text;
}
