import { html } from 'lit';
import type { MultiSelectPasteSummary } from './ms-create.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { sanitize, acceptAction, parsePaste, checkCreate } from './multi-select-creation.js';
import { create, retryCreate, dismissFailed, pasteEntries } from './multi-select-creation.js';
import { onPaste } from './multi-select-creation.js';
import { MultiSelectBaseAccessibility } from './multi-select-base-accessibility.js';

export class MultiSelectBaseCreation extends MultiSelectBaseAccessibility {
  /** Sanitizes template HTML with a strict or moderate allowlist (A24-F05, F06). */
  sanitize(html: string, preset: 'strict' | 'moderate' = 'strict'): string { return sanitize(getMultiSelectHost(this), html, preset); }

  /** True for the first of repeated identical actions; held keys and ghost clicks return false (A24-F15, F16). */
  acceptAction(key: string, repeat = false): boolean { return acceptAction(getMultiSelectHost(this), key, repeat); }

  /** Splits pasted text into at most maxPasteTokens clean values (A24-F22). */
  parsePaste(text: string): { tokens: string[]; truncated: boolean } { return parsePaste(getMultiSelectHost(this), text); }

  /** Checks created text through createNormalize and validateCreate (A24-F23). */
  checkCreate(text: string): string | undefined { return checkCreate(getMultiSelectHost(this), text); }

  /** Turns typed text into a value: an existing option with the same label, or the text itself. */
  private create(text: string): boolean { return create(getMultiSelectHost(this), text); }

  /** Retries a failed creation. */
  retryCreate(text: string): boolean { return retryCreate(getMultiSelectHost(this), text); }

  /** Forgets a failed creation. */
  dismissFailed(text: string): void { dismissFailed(getMultiSelectHost(this), text); }

  /** Splits pasted text and runs each token through the pipeline. */
  pasteEntries(text: string): MultiSelectPasteSummary { return pasteEntries(getMultiSelectHost(this), text); }

  private readonly onPaste = (event: ClipboardEvent): void => onPaste(getMultiSelectHost(this), event);
}
