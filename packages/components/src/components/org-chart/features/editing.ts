/** Inline renaming and drag to move. */
import { svg, type SVGTemplateResult } from 'lit';
import type { WarChartMark } from '../../chart-kit/chart-types.js';
import type { WarOrgChartPlaced } from '../org-layout.js';
import type { WarOrgChartNode } from '../org-tree.js';
import type { OrgChartHost } from '../org-host.js';

/** Renders the name input of the node being edited. */
export function renderEditor(host: OrgChartHost, mark: WarChartMark, p: WarOrgChartPlaced, node: WarOrgChartNode): SVGTemplateResult | '' {
  if (host.editing !== node.key) return '';
  const commit = (value: string | undefined): void => setNodeName(host, node.key, value);
  return svg`<foreignObject x="4" y=${p.height / 2 - 13} width=${p.width - 8} height="26">
    <input class="inline-edit" aria-label="Name of ${mark.label}" .value=${host.nameOf(node)}
      @pointerdown=${(e: Event) => e.stopPropagation()}
      @click=${(e: Event) => e.stopPropagation()}
      @dblclick=${(e: Event) => e.stopPropagation()}
      @keydown=${(e: KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === 'Enter') commit((e.target as HTMLInputElement).value);
        else if (e.key === 'Escape') commit(undefined);
      }}
      @blur=${(e: Event) => commit((e.target as HTMLInputElement).value)}>
  </foreignObject>`;
}

/** Ends the edit, saving a changed name. */
export function setNodeName(host: OrgChartHost, key: string, value: string | undefined): void {
  if (host.editing !== key) return;
  host.editing = '';
  const name = value?.trim();
  if (name && name !== host.nameOf(host.node(key)!))
    host.edit(key, { [host.labelField]: name });
  host.focusItem(key);
}

/** Drags a node onto its new manager. */
export function handleDrag(host: OrgChartHost, event: PointerEvent, key: string): void {
  if (!host.draggable || event.button !== 0) return;
  host.dragging = key;
  const move = (e: PointerEvent) => {
    const over = getTargetKey(host, e);
    host.active = over && over !== key ? over : '';
  };
  const stop = (e: PointerEvent) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    const over = getTargetKey(host, e);
    host.active = '';
    host.dragging = undefined;
    if (over && over !== key) host.move(key, over);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
}

/** The key of the node under the pointer. */
export function getTargetKey(host: OrgChartHost, event: PointerEvent): string | undefined {
  const hit = (host.renderRoot as ShadowRoot)
    .elementsFromPoint?.(event.clientX, event.clientY)
    .find((e: Element) => e.classList.contains('mark')) as
    SVGGElement | undefined;
  return hit?.dataset['key'];
}
