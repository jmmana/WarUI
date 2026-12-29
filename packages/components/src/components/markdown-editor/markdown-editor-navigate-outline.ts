/** The outline panel: the headings as a list to jump from, and the broken footnotes. */
import { html, nothing } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorOutlineEntry } from './markdown-editor-types.js';
import { applyCaret } from './markdown-editor-locate.js';
import { getFootnoteProblems } from './markdown-editor-navigate-footnotes.js';
import {
  applyHeadingScroll,
  getActiveEntry,
  getFlatOutline,
} from './markdown-editor-navigate-lines.js';
import { getNavigateMessage } from './markdown-editor-navigate-messages.js';
import { getNavigateState } from './markdown-editor-navigate-state.js';
import { applyTableOfContents } from './markdown-editor-navigate-toc.js';

/** Arrows, Home and End move between entries; only one of them is in the tab order. */
function handleOutlineKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  const buttons = [
    ...editor.renderRoot.querySelectorAll<HTMLButtonElement>(
      '.outline-item[data-id]',
    ),
  ];
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  const steps: Record<string, number> = {
    ArrowUp: at - 1,
    ArrowDown: at + 1,
    Home: 0,
    End: buttons.length - 1,
  };
  const next = buttons[steps[event.key] ?? -1];
  if (at < 0 || !next) return;
  event.preventDefault();
  getNavigateState(editor).focused = next.dataset['id'];
  next.focus();
  editor.requestUpdate();
}

/** One heading of the list. */
function renderEntry(
  editor: MarkdownEditorHost,
  entry: WarMarkdownEditorOutlineEntry,
  isCurrent: boolean,
  isTabStop: boolean,
) {
  return html`<li>
    <button
      type="button"
      class="outline-item"
      data-id=${entry.slug}
      style="padding-inline-start:${(entry.level - 1) * 0.75 + 0.5}rem"
      aria-current=${isCurrent ? 'location' : nothing}
      tabindex=${isTabStop ? '0' : '-1'}
      @click=${() => applyHeadingScroll(editor, entry.slug)}
    >
      ${entry.text}
    </button>
  </li>`;
}

/** The footnotes with no definition or no reference, each a button to its place. */
function renderProblems(editor: MarkdownEditorHost) {
  const problems = getFootnoteProblems(editor.text);
  if (!problems.length) return nothing;
  return html`<ul
    class="outline-problems"
    aria-label=${getNavigateMessage(editor, 'footnoteProblems')}
  >
    ${problems.map(
      (problem) =>
        html`<li>
          <button
            type="button"
            class="outline-item"
            data-problem=${problem.kind}
            @click=${() => applyCaret(editor, problem.offset)}
          >
            ${getNavigateMessage(editor, problem.kind === 'missing' ? 'footnoteMissing' : 'footnoteUnused', { label: problem.label })}
          </button>
        </li>`,
    )}
  </ul>`;
}

/** The panel, or nothing while `showOutline` is off. */
export function renderOutline(editor: MarkdownEditorHost) {
  if (!editor.showOutline) return nothing;
  const entries = getFlatOutline(editor);
  const active = getActiveEntry(editor)?.slug;
  const wanted = getNavigateState(editor).focused ?? active;
  const stop = entries.some((entry) => entry.slug === wanted)
    ? wanted
    : entries[0]?.slug;
  return html`<nav
    class="outline"
    part="outline"
    aria-label=${getNavigateMessage(editor, 'outline')}
    @keydown=${(event: KeyboardEvent) => handleOutlineKey(editor, event)}
  >
    ${
      entries.length
        ? html`<ul>
            ${entries.map((entry) => renderEntry(editor, entry, entry.slug === active, entry.slug === stop))}
          </ul>`
        : html`<p>${getNavigateMessage(editor, 'outlineEmpty')}</p>`
    }
    <button
      type="button"
      class="find-button"
      data-role="insert-toc"
      ?disabled=${!entries.length || editor.readOnly || editor.disabled}
      @click=${() => applyTableOfContents(editor)}
    >
      ${getNavigateMessage(editor, 'outlineInsert')}
    </button>
    ${renderProblems(editor)}
  </nav>`;
}
