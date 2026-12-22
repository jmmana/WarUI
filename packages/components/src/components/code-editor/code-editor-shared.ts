/** The object the features share to read and change one editor. */
import type { CodeEditorHost, EditorBridge } from './code-editor-bridge.js';
import { getEditorText } from './code-editor-text.js';

const BRIDGES = new WeakMap<CodeEditorHost, EditorBridge>();

/** The text area of an editor. */
function getInput(host: CodeEditorHost): HTMLTextAreaElement | null {
  return host.renderRoot?.querySelector('textarea') ?? null;
}

/** Fires a `war-*` event of the editor. */
function emitEvent(
  host: CodeEditorHost,
  name: string,
  detail: unknown,
): boolean {
  return host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}

/** Writes text and selection as an edit of the user. */
function applyEdit(
  host: CodeEditorHost,
  next: ReturnType<EditorBridge['state']>,
  group: string,
): void {
  const input = getInput(host);
  if (!input || host.readOnly || host.effectivelyDisabled) return;
  if (input.value !== next.text) input.value = next.text;
  input.setSelectionRange(next.start, next.end);
  if (next.text !== host.value) {
    host.value = next.text;
    emitEvent(host, 'input', { value: next.text });
  }
  for (const listen of getBridge(host).editListeners) listen(group, '');
  host.syncCaret?.();
}

/** Builds the shared object of one editor. */
function createBridge(host: CodeEditorHost): EditorBridge {
  const bridge: EditorBridge = {
    marks: new Map(),
    keys: new Map(),
    painters: new Set(),
    editListeners: new Set(),
    emit: (name, detail) => emitEvent(host, name, detail),
    input: () => getInput(host),
    state: () => {
      const input = getInput(host);
      return {
        text: input?.value ?? host.value,
        start: input?.selectionStart ?? 0,
        end: input?.selectionEnd ?? 0,
      };
    },
    applyEdit: (next, group = '') => applyEdit(host, next, group),
    paint: () => {
      for (const painter of bridge.painters) painter();
    },
    announce: (text) => {
      const region = host.renderRoot?.querySelector('.announce');
      if (region) region.textContent = text;
    },
    text: (key, values) => getEditorText(host, key, values),
  };
  // The core takes the value first; the features hear of the edit after it.
  host.renderRoot?.addEventListener('input', (event) => {
    const { target, inputType, data } = event as InputEvent;
    if (target !== getInput(host)) return;
    for (const listen of bridge.editListeners)
      listen(inputType ?? '', data ?? '');
  });
  return bridge;
}

/** The shared object of an editor, made on first use. */
export function getBridge(host: CodeEditorHost): EditorBridge {
  let bridge = BRIDGES.get(host);
  if (!bridge) BRIDGES.set(host, (bridge = createBridge(host)));
  return bridge;
}
