/** The template of the toolbar. */
import { html, nothing } from 'lit';
import { getMessage } from './markdown-editor-messages.js';
import type { ToolbarEntry } from './markdown-editor-toolbar-items.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorToolbarOptions } from './markdown-editor-toolbar-types.js';

/** What one button shows. */
export interface ToolbarButton {
  label: string;
  shortcut: string | undefined;
  pressed: boolean | 'mixed' | undefined;
  disabled: boolean;
}

/** What the template needs from the toolbar's controller. */
export interface ToolbarView {
  getButton: (id: string) => ToolbarButton;
  handleClick: (id: string) => void;
  handleMore: (open: boolean) => void;
  handleKey: (event: KeyboardEvent) => void;
  overflowed: ReadonlySet<string>;
  isMenuOpen: boolean;
  active: string | undefined;
}

/** Short marks drawn in place of the words; the name stays on the button. */
const GLYPHS: Readonly<Record<string, readonly [string, string?]>> = {
  bold: ['B', 'font-weight:700'],
  italic: ['I', 'font-style:italic;font-family:serif'],
  strikethrough: ['S', 'text-decoration:line-through'],
  heading: ['H', 'font-weight:700'],
  quote: ['\u201c\u201d'],
  code: ['</>'],
  bulletList: ['\u2022 \u2261'],
  orderedList: ['1. \u2261'],
  undo: ['\u21b6'],
  redo: ['\u21b7'],
};

/** One command button, in the bar or in the More menu. */
function renderButton(view: ToolbarView, id: string, inMenu: boolean) {
  const button = view.getButton(id);
  const glyph = inMenu ? undefined : GLYPHS[id];
  const isToggle = button.pressed !== undefined;
  const role = isToggle ? 'menuitemcheckbox' : 'menuitem';
  const title = button.shortcut
    ? `${button.label} (${button.shortcut})`
    : button.label;
  return html`<button
    type="button"
    part="toolbar-button"
    role=${inMenu ? role : nothing}
    data-command=${id}
    ?hidden=${!inMenu && view.overflowed.has(id)}
    tabindex=${!inMenu && view.active === id ? 0 : -1}
    title=${title}
    aria-label=${button.label}
    aria-pressed=${!inMenu && isToggle ? String(button.pressed) : nothing}
    aria-checked=${inMenu && isToggle ? String(button.pressed) : nothing}
    aria-disabled=${button.disabled ? 'true' : nothing}
    @mousedown=${(event: Event) => event.preventDefault()}
    @click=${() => view.handleClick(id)}
  >${
    glyph
      ? html`<span aria-hidden="true" style=${glyph[1] ?? nothing}
          >${glyph[0]}</span
        >`
      : button.label
  }</button>`;
}

/** Whether all the entry's commands went to the More menu. */
function isOverflowed(view: ToolbarView, entry: ToolbarEntry): boolean {
  if (entry.kind === 'item') return view.overflowed.has(entry.id);
  return (
    entry.kind === 'group' &&
    entry.entries.every((child) => isOverflowed(view, child))
  );
}

function renderEntry(
  view: ToolbarView,
  entry: ToolbarEntry,
  next?: ToolbarEntry,
): unknown {
  if (entry.kind === 'item') return renderButton(view, entry.id, false);
  if (entry.kind === 'separator')
    return html`<span
      class="separator"
      ?hidden=${!!next && isOverflowed(view, next)}
      role="separator"
      aria-orientation="vertical"
    ></span>`;
  return html`<span class="group" role="group" aria-label=${entry.label}
    >${entry.entries.map((child, i) =>
      renderEntry(view, child, entry.entries[i + 1]),
    )}</span
  >`;
}

/** The More button, shown while something does not fit. */
function renderMore(view: ToolbarView, name: string) {
  if (view.overflowed.size === 0) return nothing;
  return html`<button
    type="button"
    part="toolbar-button"
    class="more"
    data-command="more"
    tabindex=${view.active === 'more' ? 0 : -1}
    aria-label=${name}
    title=${name}
    aria-haspopup="menu"
    aria-expanded=${view.isMenuOpen ? 'true' : 'false'}
    @click=${() => view.handleMore(!view.isMenuOpen)}
  >
    <span aria-hidden="true">\u22ef</span>
  </button>`;
}

/** The whole toolbar; null when it has no entries. */
export function renderBar(
  editor: MarkdownEditorHost,
  view: ToolbarView,
  entries: readonly ToolbarEntry[],
  options: WarMarkdownEditorToolbarOptions,
): unknown {
  if (entries.length === 0) return null;
  const name =
    options.label ?? getMessage(editor, 'toolbarLabel', 'Formatting');
  const more =
    options.overflowLabel ?? getMessage(editor, 'toolbarMore', 'More');
  return html`<div
    class="toolbar-anchor"
    @keydown=${(event: KeyboardEvent) => view.handleKey(event)}
    @focusout=${(event: FocusEvent) => {
      const anchor = event.currentTarget as Element;
      const to = event.relatedTarget as Node | null;
      if (view.isMenuOpen && to && !anchor.contains(to)) view.handleMore(false);
    }}
  >
    <div
      class="toolbar"
      part="toolbar"
      role="toolbar"
      aria-orientation="horizontal"
      aria-label=${name}
      data-overflow=${options.overflow ?? 'menu'}
    >
      ${entries.map((entry, i) => renderEntry(view, entry, entries[i + 1]))}
      ${renderMore(view, more)}
    </div>
    ${
      view.isMenuOpen && view.overflowed.size
        ? html`<div
            class="toolbar-menu"
            popover="manual"
            role="menu"
            aria-label=${more}
          >
            ${[...view.overflowed].map((id) => renderButton(view, id, true))}
          </div>`
        : nothing
    }
  </div>`;
}
