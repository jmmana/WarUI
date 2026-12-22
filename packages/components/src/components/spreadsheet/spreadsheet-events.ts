/**
 * Hands the grid events to the interaction code, and keeps those that arrive
 * before it has loaded so that no early click or key is lost.
 */
import type * as interaction from './features/interaction.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

const SCROLL_KEYS = /^(Arrow|Page|Home|End| )/;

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

/** Handles an event now, or once the interaction code arrives. */
export function handleGridEvent<T extends Event>(
  ui: SpreadsheetUi,
  event: T,
  run: (module: typeof interaction, event: T) => void,
): void {
  if (ui.interaction) return run(ui.interaction, event);
  // Keys that would scroll the page are taken before the wait.
  if (SCROLL_KEYS.test((event as unknown as KeyboardEvent).key ?? ''))
    event.preventDefault();
  const kept = createEventCopy(event);
  void ui.loadInteraction().then((module) => module && run(module, kept));
}
