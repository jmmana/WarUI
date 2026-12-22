/** Autocomplete from a list or a provider of the application. */
import { css, type TemplateResult } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import type { CodeEditorHost } from '../code-editor-bridge.js';
import {
  createCompleter,
  type Completer,
} from '../code-editor-complete-controller.js';
import { syncPopup } from '../code-editor-complete-popup.js';
import {
  codeEditorCompleteStyles,
  renderCompletions,
} from '../code-editor-complete-render.js';

export const styles = css`
  ${codeEditorCompleteStyles}
`;

const COMPLETERS = new WeakMap<CodeEditorHost, Completer>();

/** The list under the caret. */
export function render(host: CodeEditorHost): TemplateResult | '' {
  const completer = COMPLETERS.get(host);
  return completer
    ? renderCompletions(host.bridge, completer.state, (i) => completer.accept(i))
    : '';
}

/** Opens the list because the reader asked. */
export function openCompletions(host: CodeEditorHost): void {
  host.bridge.input()?.focus();
  void COMPLETERS.get(host)?.request(true);
}

/** Closes the list when the caret is moved away or the text scrolls. */
function syncListeners(host: CodeEditorHost, completer: Completer): void {
  const input = host.bridge.input()!;
  for (const type of ['blur', 'pointerdown', 'scroll'])
    input.addEventListener(type, () => completer.close());
  input.addEventListener('keydown', (event) => {
    if (/^(?:ArrowLeft|ArrowRight|Home|End)$/.test(event.key))
      completer.close();
  });
}

/** Follows the typing of the reader. */
export function createController(host: CodeEditorHost): WarFeatureController {
  const completer = createCompleter(host);
  COMPLETERS.set(host, completer);
  host.bridge.keys.set('complete', (e) => completer.handleKey(e));
  host.bridge.editListeners.add((type) => completer.handleEdit(type));
  let isWatching = false;
  return {
    hostUpdated: () => {
      if (!isWatching && host.bridge.input()) {
        isWatching = true;
        syncListeners(host, completer);
      }
      syncPopup(host, completer.state);
    },
    hostDisconnected: () => completer.close(),
  };
}
