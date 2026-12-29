/** The find and replace bar. */
import { html, nothing } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorFindOptions } from './markdown-editor-types.js';
import {
  getFindMessage,
  type MarkdownEditorFindText,
} from './markdown-editor-find-messages.js';
import {
  applyAllReplacements,
  applyCurrentReplacement,
} from './markdown-editor-find-replace.js';
import {
  closeFindBar,
  getFindSession,
  applyMatchStep,
  syncFindMatches,
  type MarkdownEditorFindSession,
} from './markdown-editor-find-session.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';

const OPTIONS: readonly [
  keyof WarMarkdownEditorFindOptions,
  string,
  MarkdownEditorFindText,
][] = [
  ['matchCase', 'Aa', 'findMatchCase'],
  ['wholeWord', '\u201Cab\u201D', 'findWholeWord'],
  ['ignoreDiacritics', '\u00E1=a', 'findIgnoreDiacritics'],
  ['useRegex', '.*', 'findUseRegex'],
];

/** A button of the bar, named for screen readers and on hover. */
function renderButton(
  editor: MarkdownEditorHost,
  key: MarkdownEditorFindText,
  content: string,
  run: () => unknown,
  isDisabled = false,
) {
  const name = getFindMessage(editor, key);
  return html`<button
    type="button"
    class="find-button"
    aria-label=${name}
    title=${name}
    ?disabled=${isDisabled}
    @click=${run}
  >
    ${content}
  </button>`;
}

/** Enter moves between matches or replaces; Escape closes; the editor's shortcuts still work. */
function handleBarKey(editor: MarkdownEditorHost, event: KeyboardEvent): void {
  if (event.isComposing) return;
  const target = event.composedPath()[0] as HTMLElement;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    void closeFindBar(editor);
  } else if (event.key === 'Enter' && target.matches('input')) {
    event.preventDefault();
    if (target.matches('[data-role="replacement"]'))
      void applyCurrentReplacement(editor);
    else applyMatchStep(editor, event.shiftKey ? -1 : 1);
  } else getMarkdownEditorInternals(editor).onKeyDown(event);
}

/** Runs the search again after the query or an option changed. */
function applySearch(editor: MarkdownEditorHost): void {
  syncFindMatches(editor);
  editor.requestUpdate();
}

/** The toggles of the search options. */
function renderOptions(
  editor: MarkdownEditorHost,
  session: MarkdownEditorFindSession,
) {
  return OPTIONS.map(([option, symbol, key]) => {
    const name = getFindMessage(editor, key);
    return html`<button
      type="button"
      class="find-button"
      data-option=${option}
      aria-label=${name}
      title=${name}
      aria-pressed=${session.options[option] ? 'true' : 'false'}
      @click=${() => {
        session.options = {
          ...session.options,
          [option]: !session.options[option],
        };
        applySearch(editor);
      }}
    >
      ${symbol}
    </button>`;
  });
}

/** The second row: what to write instead, and the two buttons that write it. */
function renderReplaceRow(
  editor: MarkdownEditorHost,
  session: MarkdownEditorFindSession,
) {
  const isLocked =
    editor.readOnly || editor.disabled || !session.matches.length;
  const name = getFindMessage(editor, 'findReplaceInput');
  return html`<div class="find-row">
    <input
      type="text"
      data-role="replacement"
      aria-label=${name}
      placeholder=${name}
      .value=${session.replacement}
      @input=${(event: Event) => (session.replacement = (event.target as HTMLInputElement).value)}
    />
    ${renderButton(editor, 'findReplace', getFindMessage(editor, 'findReplace'), () => applyCurrentReplacement(editor), isLocked)}
    ${renderButton(editor, 'findReplaceAll', getFindMessage(editor, 'findReplaceAll'), () => applyAllReplacements(editor), isLocked)}
  </div>`;
}

/** The count shown next to the input, and the sentence a screen reader hears. */
function getCountTexts(
  editor: MarkdownEditorHost,
  session: MarkdownEditorFindSession,
): [string, string] {
  if (!session.query) return ['', ''];
  if (session.error) return ['', ''];
  if (!session.matches.length) {
    const none = getFindMessage(editor, 'findNone');
    return [none, none];
  }
  const values = {
    current: session.current + 1,
    total: session.matches.length,
  };
  return [
    getFindMessage(editor, 'findCount', values),
    getFindMessage(editor, 'findStatus', values),
  ];
}

/** The find bar, or nothing while it is closed. */
export function renderFindBar(editor: MarkdownEditorHost) {
  const session = getFindSession(editor);
  if (!session.isOpen) return nothing;
  const name = getFindMessage(editor, 'findInput');
  const [count, spoken] = getCountTexts(editor, session);
  const isEmpty = !session.matches.length;
  return html`<div
    class="find"
    part="find find-bar"
    role="search"
    aria-label=${getFindMessage(editor, 'findLabel')}
    @keydown=${(event: KeyboardEvent) => handleBarKey(editor, event)}
  >
    <div class="find-row">
      <input
        type="text"
        data-role="query"
        aria-label=${name}
        placeholder=${name}
        aria-invalid=${session.error ? 'true' : 'false'}
        .value=${session.query}
        @input=${(event: Event) => {
          session.query = (event.target as HTMLInputElement).value;
          applySearch(editor);
        }}
      />
      <span class="find-count" aria-hidden="true">${count}</span>
      ${renderButton(editor, 'findPrevious', '\u2191', () => applyMatchStep(editor, -1), isEmpty)}
      ${renderButton(editor, 'findNext', '\u2193', () => applyMatchStep(editor, 1), isEmpty)}
      ${renderOptions(editor, session)}
      ${renderButton(editor, 'findToggleReplace', '\u21C4', () => {
        session.isReplaceShown = !session.isReplaceShown;
        editor.requestUpdate();
      })}
      ${renderButton(editor, 'findClose', '\u00D7', () => closeFindBar(editor))}
    </div>
    ${session.isReplaceShown ? renderReplaceRow(editor, session) : nothing}
    ${session.error ? html`<div class="find-error" role="alert">${getFindMessage(editor, 'findInvalid')}: ${session.error}</div>` : nothing}
    <span class="sr-only" role="status" aria-live="polite"
      >${session.announcement || spoken}</span
    >
  </div>`;
}
