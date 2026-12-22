/** The toolbar: part of the first view, so a button works before its code is here. */
import { html, nothing, svg } from 'lit';
import { findTopic } from '@warlockcode/warui-core/mind-map/tree';
import { getFeatureController } from '../../base/features.js';
import type { EditingController } from './features/editing.js';
import type { MindMapBase } from './mind-map-base.js';

const ICONS = {
  mindMapUndo: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6',
  mindMapRedo: 'm15 7 5 5-5 5m5-5H10a6 6 0 0 0-6 6',
  mindMapAddChild: 'M3 5h7v5H3zM6 10v7h7m4-3v6m-3-3h6',
  mindMapAddSibling: 'M3 4h10v5H3zm5 11v6m-3-3h6',
  mindMapRename: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  mindMapDetails: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5',
  mindMapDelete: 'M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13',
};

/** Undo, redo, add, rename and delete. */
function renderEditingTools(host: MindMapBase) {
  const editing = getFeatureController<EditingController>(host, 'editing');
  const [selected] = host.selectedIds;
  const place = selected ? findTopic(host.root, selected) : undefined;
  const id = place?.topic.id;
  const button = (
    key: keyof typeof ICONS,
    enabled: boolean,
    run: (controller: EditingController) => void,
    expanded?: boolean,
  ) => {
    const label = host.getText(key);
    return html`<button
      type="button"
      title=${label}
      aria-label=${label}
      aria-expanded=${expanded ?? nothing}
      ?disabled=${!enabled}
      @click=${() => host.edit(run)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        ${svg`<path d=${ICONS[key]} />`}
      </svg>
    </button>`;
  };
  return html`${button('mindMapUndo', Boolean(editing?.canUndo), (e) => e.undo())}
  ${button('mindMapRedo', Boolean(editing?.canRedo), (e) => e.redo())}
  ${button('mindMapAddChild', true, (e) => e.addAndRename(id ?? host.root.id, 'child'))}
  ${button('mindMapAddSibling', Boolean(place?.parent), (e) => e.addAndRename(id!, 'sibling'))}
  ${button('mindMapRename', Boolean(id), (e) => e.startRename(id!))}
  ${button('mindMapDetails', Boolean(id), () => void host.toggleDetails(), host.ui.isPanelOpen)}
  ${button('mindMapDelete', Boolean(place?.parent), (e) => e.remove(id!))}`;
}

/** The buttons that only change the view. */
function renderViewTools(host: MindMapBase) {
  const button = (key: string, text: string, run: () => void) =>
    html`<button
      type="button"
      title=${host.getText(key)}
      aria-label=${host.getText(key)}
      ?disabled=${host.isInert}
      @click=${run}
    >
      ${text}
    </button>`;
  return html`${button('mindMapZoomOut', '−', () => host.zoomOut())}
  ${button('mindMapZoomIn', '+', () => host.zoomIn())}
  ${button('mindMapFit', '⛶', () => host.fit())}`;
}

/** The whole toolbar, with the slot of the application. */
export function renderToolbar(host: MindMapBase) {
  return html`<div
    class="toolbar"
    part="toolbar"
    role="group"
    aria-label=${host.getText('mindMapToolbar')}
  >
    ${host.isEditable ? renderEditingTools(host) : nothing}
    <span class="spacer"></span>${renderViewTools(host)}<slot
      name="toolbar"
    ></slot>
  </div>`;
}
