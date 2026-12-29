/** The focus, the selection and the place of the open editor. */
import { getSelectionRange } from './tree-view-edit-rules.js';
import type { EditSession } from './tree-view-edit-session.js';
import type { TreeViewHost } from './tree-view-host.js';

const FOCUSABLE = 'input, select, textarea, button, [tabindex]';

/** The focused control of the open editor, else its first one. */
export function getEditorControl(host: HTMLElement): HTMLElement | undefined {
  const editor = host.shadowRoot?.querySelector('[part="editor"]');
  if (!editor) return undefined;
  const active = host.shadowRoot!.activeElement as HTMLElement | null;
  if (active && editor.contains(active)) return active;
  return editor.querySelector<HTMLElement>(FOCUSABLE) ?? undefined;
}

/** Focus first, then the selection, so that screen readers read it. */
export function setEditorFocus(
  host: TreeViewHost,
  session: EditSession,
): boolean {
  const control = getEditorControl(host);
  if (!control) return false;
  control.focus();
  control.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  if (!(control instanceof HTMLInputElement)) return true;
  const mode = host.editSelection;
  const isLeaf = host.data.model.isLeafNode(
    host.data.model.getNode(session.key)!,
  );
  let range: readonly [number, number];
  if (typeof mode === 'function') {
    const clamp = (at: number) =>
      Math.max(0, Math.min(session.value.length, at || 0));
    const [start, end] = mode(session.item, session.value);
    range = [Math.min(clamp(start), clamp(end)), clamp(end)];
  } else range = getSelectionRange(session.value, mode, isLeaf);
  control.setSelectionRange(range[0], range[1]);
  return true;
}

/** A popover with no room below goes above the editor. */
export function setPopoverSide(host: TreeViewHost): void {
  const root = host.shadowRoot;
  const popover = root?.querySelector<HTMLElement>(
    '[part="editor-error"].popover',
  );
  const tree = root?.querySelector('[part="tree"]');
  if (!popover || !tree) return;
  popover.removeAttribute('data-flip');
  const bottom = Math.min(
    tree.getBoundingClientRect().bottom,
    host.ownerDocument.defaultView?.innerHeight ?? Infinity,
  );
  popover.toggleAttribute(
    'data-flip',
    popover.getBoundingClientRect().bottom > bottom,
  );
}
