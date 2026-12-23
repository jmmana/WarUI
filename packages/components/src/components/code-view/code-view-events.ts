import type { CodeViewHost } from './code-view-host.js';
import type { WarCodeViewTokenInfo } from './code-view-types.js';
import { applyNextChange, applyPreviousChange } from './code-view-diff.js';
import {
  applyNextProblem,
  applyPreviousProblem,
} from './code-view-navigation.js';
import { closeFind, openFind } from './code-view-find.js';
import { focusLine } from './code-view-lines.js';
import { handleCopy } from './code-view-copy.js';
import { occurrenceCategory, getOccurrenceKey } from './code-view-constants.js';
import { renderSchemaCard } from './code-view-chrome.js';
import { toggleFormat } from './code-view-fold.js';
import { updateMarks } from './code-view-model.js';

/** On lines key for the code view. */
export function handleLinesKey(
  host: CodeViewHost,
  event: KeyboardEvent,
): boolean {
  const mod = event.ctrlKey || event.metaKey;
  const total = host.rawLines.length;
  const keys: Record<string, number> = {
    ArrowDown: host._cur + 1,
    ArrowUp: host._cur - 1,
    Home: 1,
    End: total,
  };
  if (mod && event.key.toLowerCase() === 'g') {
    event.preventDefault();
    host._goto = true;
    void host.updateComplete.then(() =>
      host.renderRoot.querySelector<HTMLInputElement>('.goto-input')?.focus(),
    );
    return true;
  }
  if (mod || !(event.key in keys)) return false;
  event.preventDefault();
  focusLine(host, keys[event.key]!);
  return true;
}

/** Handles the F7, F8 and Alt+arrow keys that jump between changes and problems. */
function handleChangeKeys(host: CodeViewHost, event: KeyboardEvent): boolean {
  if (event.key === 'F7' && host.diffRows && !host.noShortcuts) {
    event.preventDefault();
    if (event.shiftKey) applyPreviousChange(host);
    else applyNextChange(host);
    return true;
  }
  if (event.key === 'F8' && host.merged.length) {
    event.preventDefault();
    if (event.shiftKey) applyPreviousProblem(host);
    else applyNextProblem(host);
    return true;
  }
  if (event.altKey && host.merged.length) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      applyNextProblem(host);
      return true;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      applyPreviousProblem(host);
      return true;
    }
  }
  return false;
}

/** On keydown for the code view. */
export function handleKeydown(host: CodeViewHost, event: KeyboardEvent): void {
  const mod = event.ctrlKey || event.metaKey;
  if (host.reading === 'lines' && handleLinesKey(host, event)) return;
  if (handleChangeKeys(host, event)) return;
  if (
    host.searchable &&
    mod &&
    !event.shiftKey &&
    event.key.toLowerCase() === 'f'
  ) {
    event.preventDefault();
    openFind(host);
    return;
  }
  if (event.key === 'Escape') {
    if (host._findOpen) {
      event.preventDefault();
      closeFind(host);
    } else if (host._hover) host._hover = null;
    return;
  }
  if (host.noShortcuts || !mod || !event.shiftKey) return;
  const key = event.key.toLowerCase();
  if (key === 'c' && !host.noCopy) {
    event.preventDefault();
    void handleCopy(host);
  } else if (key === 'f' && host.formatToggle) {
    event.preventDefault();
    toggleFormat(host);
  }
}

/** Token from event for the code view. */
export function getTokenFromEvent(
  host: CodeViewHost,
  e: Event,
): WarCodeViewTokenInfo | null {
  const el = (e.target as HTMLElement | null)?.closest?.(
    '[data-s]',
  ) as HTMLElement | null;
  if (!el) return null;
  const line = Number(el.closest<HTMLElement>('.line')?.dataset['line']);
  const cls = [...el.classList].find((c) => c.startsWith('t-'));
  return {
    text: el.textContent ?? '',
    category: cls ? cls.slice(2) : 'text',
    line,
    column: Number(el.dataset['s']) + 1,
  };
}

/** On code click for the code view. */
export function handleCodeClick(host: CodeViewHost, e: Event): void {
  const info = getTokenFromEvent(host, e);
  if (
    !info ||
    !/^(identifier|qualifier|function|procedure|type)/.test(info.category)
  )
    return;
  host.emit('code-view-identifier-click', info);
}

/** Highlights every occurrence of an identifier (by name); `null` clears it (CODEV-A22-F09). */
export function applyOccurrenceHighlight(
  host: CodeViewHost,
  name: string | null,
): number {
  const key = name ? getOccurrenceKey(name) : '';
  if (key === host._occ) return getOccurrences(host);
  host._occ = key;
  updateMarks(host);
  return getOccurrences(host);
}

/** Occurrences for the code view. */
export function getOccurrences(host: CodeViewHost): number {
  return host.marks.size
    ? [...host.marks.values()].reduce(
        (n, l) => n + l.filter((m) => m.kind === 'occ').length,
        0,
      )
    : 0;
}

/** On code over for the code view. */
export function handleCodeOver(host: CodeViewHost, e: Event): void {
  if (host.bracketColors) {
    const br = (e.target as HTMLElement | null)?.closest?.('[data-br]');
    const id = br ? Number(br.getAttribute('data-br')) : -1;
    if (id !== host._brActive) host._brActive = id;
  }
  if (host.inspect) {
    const el = (e.target as HTMLElement | null)?.closest?.('[data-s]');
    const cls = el ? [...el.classList].find((c) => c.startsWith('t-')) : '';
    const mods = el?.getAttribute('data-mods');
    host._inspected = cls ? `${cls.slice(2)}${mods ? ` (${mods})` : ''}` : '';
  }
  if (host.occurrenceHighlight) {
    const t = getTokenFromEvent(host, e);
    applyOccurrenceHighlight(
      host,
      t && occurrenceCategory.test(t.category) ? t.text : null,
    );
  }
  if (!host.hoverProvider && !host.schema) return;
  const info = getTokenFromEvent(host, e);
  if (!info) return;
  let text: string | null | undefined;
  try {
    text = host.hoverProvider?.(info);
  } catch (error) {
    host.emit('code-view-render-error', { source: 'hoverProvider', error });
  }
  if (!text && host.schema) text = renderSchemaCard(host, info);
  host._hover = text
    ? { text: String(text).slice(0, 500), line: info.line }
    : null;
  if (text) host.live.announce(String(text).slice(0, 500));
}
