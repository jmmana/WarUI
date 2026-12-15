import type { WarSankeyDiagram } from '../war-sankey-diagram.js';

export function start(
  host: WarSankeyDiagram,
  event: PointerEvent,
  key: string,
  from: number,
): void {
  if (!host.draggable || event.button !== 0) return;
  event.stopPropagation();
  const vertical = host.orientation === 'vertical';
  const origin = vertical ? event.clientX : event.clientY;
  const move = (e: PointerEvent) =>
    host.moveNode(
      key,
      from + ((vertical ? e.clientX : e.clientY) - origin) / host.zoom,
    );
  const stop = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
}
