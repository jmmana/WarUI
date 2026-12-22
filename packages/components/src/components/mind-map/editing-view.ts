/** The editing buttons of the toolbar. */
import { html, svg } from 'lit';
import { findTopic } from '@warlockcode/warui-core/mind-map/tree';
import type { EditingController } from './editing-controller.js';
import type { MindMapBase } from './mind-map-base.js';

const ICONS = {
  mindMapUndo: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6',
  mindMapRedo: 'm15 7 5 5-5 5m5-5H10a6 6 0 0 0-6 6',
  mindMapAddChild: 'M3 5h7v5H3zM6 10v7h7m4-3v6m-3-3h6',
  mindMapAddSibling: 'M3 4h10v5H3zm5 11v6m-3-3h6',
  mindMapRename: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  mindMapDelete: 'M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13',
};

/** Renders undo, redo, add, rename and delete. */
export function renderEditingTools(
  host: MindMapBase,
  editing: EditingController,
) {
  const [selected] = host.selectedIds;
  const place = selected ? findTopic(host.root, selected) : undefined;
  const id = place?.topic.id;
  const button = (
    key: keyof typeof ICONS,
    enabled: boolean,
    run: () => void,
  ) => {
    const label = host.getText(key);
    // Kept focus: a press must not take it from the selected topic.
    return html`<button
      type="button"
      title=${label}
      aria-label=${label}
      ?disabled=${!enabled}
      @click=${run}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        ${svg`<path d=${ICONS[key]} />`}
      </svg>
    </button>`;
  };
  return html`${button('mindMapUndo', editing.canUndo, () => editing.undo())}
  ${button('mindMapRedo', editing.canRedo, () => editing.redo())}
  ${button('mindMapAddChild', true, () => editing.addAndRename(id ?? host.root.id, 'child'))}
  ${button('mindMapAddSibling', Boolean(place?.parent), () => editing.addAndRename(id!, 'sibling'))}
  ${button('mindMapRename', Boolean(id), () => editing.startRename(id!))}
  ${button('mindMapDelete', Boolean(place?.parent), () => editing.remove(id!))}`;
}
