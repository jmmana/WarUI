/**
 * Hands the grid events to the interaction code, and keeps those that arrive
 * before it has loaded so that no early click, key, copy or paste is lost.
 */
import type * as interaction from './features/interaction.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

const SCROLL_KEYS = /^(Arrow|Page|Home|End| )/;
const CLIPBOARD_TYPES = ['text/plain', 'text/html'] as const;

/** Creates a copy of what the handlers read, which is gone after the dispatch. */
function createEventCopy<T extends Event>(event: T): T {
  const copy: Record<string, unknown> = {
    preventDefault: () => undefined,
    stopPropagation: () => undefined,
  };
  for (const key in event) {
    const value = (event as unknown as Record<string, unknown>)[key];
    if (typeof value !== 'function') copy[key] = value;
  }
  return copy as unknown as T;
}

/**
 * Keeps a paste: the clipboard can only be read while the event is dispatched.
 */
function handleEarlyPaste(event: ClipboardEvent): {
  getData(type: string): string;
} {
  const data: Record<string, string> = {};
  for (const type of CLIPBOARD_TYPES)
    data[type] = event.clipboardData?.getData(type) ?? '';
  event.preventDefault();
  return { getData: (type) => data[type] ?? '' };
}

/**
 * Keeps a copy: the clipboard is promised now, inside the user's gesture, and
 * filled once the code that serialises the selection is there.
 */
function handleEarlyCopy<T extends Event>(
  ui: SpreadsheetUi,
  event: T,
  run: (module: typeof interaction, event: T) => void,
): void {
  const data: Record<string, string> = {};
  const kept = createEventCopy(event) as unknown as Record<string, unknown>;
  kept['clipboardData'] = {
    setData: (type: string, text: string) => (data[type] = text),
  };
  event.preventDefault();
  const done = ui.loadInteraction().then((module) => {
    if (module) run(module, kept as unknown as T);
  });
  const clipboard = ui.host.ownerDocument.defaultView?.navigator.clipboard;
  if (!clipboard) return;
  if (typeof ClipboardItem !== 'function' || !clipboard.write)
    return void done.then(() => clipboard.writeText(data['text/plain'] ?? ''));
  const later = (type: string) =>
    done.then(() => new Blob([data[type] ?? ''], { type }));
  const item = new ClipboardItem(
    Object.fromEntries(CLIPBOARD_TYPES.map((t) => [t, later(t)])),
  );
  void clipboard.write([item]).catch(() => ui.say(ui.text('loadError')));
}

/** Handles an event now, or once the interaction code arrives. */
export function handleGridEvent<T extends Event>(
  ui: SpreadsheetUi,
  event: T,
  run: (module: typeof interaction, event: T) => void,
): void {
  if (ui.interaction) return run(ui.interaction, event);
  if (event.type === 'copy' || event.type === 'cut')
    return handleEarlyCopy(ui, event, run);
  // Keys that would scroll the page are taken before the wait.
  if (SCROLL_KEYS.test((event as unknown as KeyboardEvent).key ?? ''))
    event.preventDefault();
  const kept = createEventCopy(event) as unknown as Record<string, unknown>;
  if (event.type === 'paste')
    kept['clipboardData'] = handleEarlyPaste(
      event as unknown as ClipboardEvent,
    );
  void ui
    .loadInteraction()
    .then((module) => module && run(module, kept as unknown as T));
}
