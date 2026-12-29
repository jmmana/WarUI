/**
 * Typing on a phone or tablet: the source gets sentence capitals and
 * autocorrect in prose, and neither inside a fenced code block. The host's
 * `autocapitalize` and `autocorrect` attributes set the prose values.
 */
import type { ReactiveController } from 'lit';
import { isInsideFence } from '../md-command-blocks.js';
import type { WarMarkdownEditor } from '../war-markdown-editor.js';

const MOVES = ['input', 'keyup', 'pointerup', 'focusin', 'select'] as const;
const ATTRIBUTES = ['autocapitalize', 'autocorrect'];

/** Writes the keyboard attributes that fit where the caret is. */
function applyKeyboardHints(editor: WarMarkdownEditor): void {
  const source = editor.sourceElement;
  if (!source) return;
  const code = isInsideFence(source.value, source.selectionStart);
  const [capitals, correct] = ATTRIBUTES.map((name) =>
    code ? 'off' : editor.getAttribute(name),
  );
  source.setAttribute('autocapitalize', capitals ?? 'sentences');
  source.setAttribute('autocorrect', correct ?? 'on');
}

/** Keeps the source's keyboard attributes in step with the caret and the host. */
export function createController(editor: WarMarkdownEditor): ReactiveController {
  const apply = () => applyKeyboardHints(editor);
  const attributes = new MutationObserver(apply);
  return {
    hostConnected() {
      for (const type of MOVES) editor.renderRoot.addEventListener(type, apply);
      attributes.observe(editor, { attributeFilter: ATTRIBUTES });
    },
    hostDisconnected() {
      for (const type of MOVES)
        editor.renderRoot.removeEventListener(type, apply);
      attributes.disconnect();
    },
    hostUpdated: apply,
  };
}
