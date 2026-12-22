/** Position of the ER inline editor, loaded with it. */
import type { DiagramHost } from './diagram-host.js';
import type { ErEditor } from './diagram-types.js';

/** Places the inline editor over the point of the diagram it edits. */
export function getEditorStyle(host: DiagramHost, editor: ErEditor): string {
  const svgEl = host.shadowRoot?.querySelector('svg');
  const frame = host.shadowRoot?.querySelector('.frame');
  const a = svgEl?.getBoundingClientRect();
  const b = frame?.getBoundingClientRect();
  const left =
    (a?.left ?? 0) -
    (b?.left ?? 0) +
    editor.x * host.viewport.zoom +
    host.viewport.x;
  const top =
    (a?.top ?? 0) -
    (b?.top ?? 0) +
    editor.y * host.viewport.zoom +
    host.viewport.y;
  return `inset-inline-start:${Math.max(0, Math.round(left))}px;inset-block-start:${Math.max(0, Math.round(top))}px`;
}
