/** Opens, moves through and accepts suggestions. */
import { getBridge } from './code-editor-shared.js';
import type { CodeEditorHost } from './code-editor-bridge.js';
import { getContext, loadItems } from './code-editor-complete-items.js';
import type { CompleteState } from './code-editor-complete-render.js';

export interface Completer {
  state: CompleteState;
  request(isAsked: boolean): Promise<void>;
  close(): void;
  accept(index: number): void;
  handleKey(event: KeyboardEvent): boolean;
  handleEdit(type: string): void;
}

/** What one editor remembers between requests. */
interface Session {
  host: CodeEditorHost;
  state: CompleteState;
  abort?: AbortController;
  isAccepting: boolean;
}

/** Shows a new state of the list. */
function setList(
  session: Session,
  status: CompleteState['status'],
  items: CompleteState['items'] = [],
): void {
  Object.assign(session.state, { status, items, active: 0 });
  session.host.requestUpdate();
}

function close(session: Session): void {
  session.abort?.abort();
  if (session.state.status) setList(session, '');
}

/** Asks for suggestions; typing asks only after a word or a dot. */
async function loadSuggestions(session: Session, isAsked: boolean): Promise<void> {
  const { host } = session;
  session.abort?.abort();
  const abort = (session.abort = new AbortController());
  const context = getContext(host, abort.signal);
  const isWorthy = context.word || context.before.endsWith('.');
  if (host.readOnly || !(isAsked || isWorthy)) return close(session);
  const wait = setTimeout(() => {
    if (!abort.signal.aborted) setList(session, 'loading');
  }, 200);
  try {
    const items = await loadItems(host, context);
    if (abort.signal.aborted) return;
    setList(session, items.length ? 'open' : '', items);
    if (items.length)
      getBridge(host).announce(
        getBridge(host).text('codeEditorSuggestionCount', { count: items.length }),
      );
  } catch {
    if (!abort.signal.aborted) setList(session, 'error');
  } finally {
    clearTimeout(wait);
  }
}

/** Writes a suggestion over the typed word. */
function applySuggestion(session: Session, index: number): void {
  const { host } = session;
  const item = session.state.items[index];
  if (!item) return;
  const state = getBridge(host).state();
  const { word } = getContext(host, new AbortController().signal);
  const insert = item.insertText ?? item.label;
  const from = state.end - word.length;
  close(session);
  session.isAccepting = true;
  getBridge(host).applyEdit({
    text: state.text.slice(0, from) + insert + state.text.slice(state.end),
    start: from + insert.length,
    end: from + insert.length,
  });
  session.isAccepting = false;
}

/** Arrows move, Enter or Tab accept and Escape closes. */
function handleKey(session: Session, event: KeyboardEvent): boolean {
  const { state, host } = session;
  if (!state.status || event.ctrlKey || event.metaKey || event.altKey)
    return false;
  if (event.key === 'Escape') {
    close(session);
    return true;
  }
  if (state.status !== 'open') return false;
  const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (by) {
    const total = state.items.length;
    state.active = (state.active + by + total) % total;
    host.requestUpdate();
    return true;
  }
  if (event.shiftKey || (event.key !== 'Enter' && event.key !== 'Tab'))
    return false;
  applySuggestion(session, state.active);
  return true;
}

/** Creates the autocomplete behaviour of one editor. */
export function createCompleter(host: CodeEditorHost): Completer {
  const state: CompleteState = { status: '', items: [], active: 0 };
  const session: Session = { host, state, isAccepting: false };
  return {
    state,
    request: (isAsked) => loadSuggestions(session, isAsked),
    close: () => close(session),
    accept: (index) => applySuggestion(session, index),
    handleKey: (event) => handleKey(session, event),
    handleEdit: (type) => {
      if (session.isAccepting) return;
      const isTyping = type === 'insertText' || type === 'type';
      const isDeleting = type.startsWith('delete') && !!state.status;
      if (isTyping || isDeleting) void loadSuggestions(session, false);
      else close(session);
    },
  };
}
