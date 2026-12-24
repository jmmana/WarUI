import type { MarkdownEditorHost } from './markdown-editor-host.js';

const panes = ['source', 'preview'] as const;

/** Moves between the source and preview tabs with the arrow keys, Home and End. */
function handlePaneTabKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  let next: (typeof panes)[number];
  if (event.key.startsWith('Arrow'))
    next = editor.activeTab === 'source' ? 'preview' : 'source';
  else if (event.key === 'Home') next = 'source';
  else if (event.key === 'End') next = 'preview';
  else return;
  event.preventDefault();
  editor.activeTab = next;
  editor.renderRoot
    .querySelector<HTMLElement>(`[data-tab="${next}"]`)
    ?.focus();
}

function setOrRemove(el: Element, name: string, value: string | null): void {
  if (value === null) el.removeAttribute(name);
  else el.setAttribute(name, value);
}

/**
 * Completes the tab pattern of the tabbed layout: one tab stop, arrow keys, and
 * the shown pane as the selected tab's panel. Undoes it in every other layout.
 */
export function applyPaneTabs(editor: MarkdownEditorHost): void {
  const root = editor.renderRoot;
  const list = root.querySelector<HTMLElement>('[data-role="pane-tabs"]');
  if (list)
    list.onkeydown = (event) => handlePaneTabKey(editor, event);
  for (const name of panes) {
    const selected = list !== null && editor.activeTab === name;
    const tab = list?.querySelector(`[data-tab="${name}"]`);
    if (tab) {
      setOrRemove(tab, 'id', `pane-tab-${name}`);
      setOrRemove(tab, 'tabindex', selected ? '0' : '-1');
      setOrRemove(tab, 'aria-controls', selected ? `pane-${name}` : null);
    }
    const pane = root.querySelector(`.pane[data-pane="${name}"]`);
    if (!pane) continue;
    setOrRemove(pane, 'id', selected ? `pane-${name}` : null);
    setOrRemove(pane, 'role', selected ? 'tabpanel' : null);
    setOrRemove(pane, 'aria-labelledby', selected ? `pane-tab-${name}` : null);
  }
}
