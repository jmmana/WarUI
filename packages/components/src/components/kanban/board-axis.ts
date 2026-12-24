import type { KanbanHost } from './kanban-host.js';

/** Tells whether the columns are stacked as lanes, with the cards flowing across. */
export function isVertical(host: KanbanHost): boolean {
  return host.orientation === 'vertical';
}

/** Turns an arrow key of a vertical board into the one with the same meaning when horizontal. */
export function getAxisKey(host: KanbanHost, key: string): string {
  if (!isVertical(host)) return key;
  const [back, forward]: [string, string] =
    host.direction === 'rtl'
      ? ['ArrowRight', 'ArrowLeft']
      : ['ArrowLeft', 'ArrowRight'];
  const swapped: Record<string, string> = {
    ArrowUp: back,
    ArrowDown: forward,
    [back]: 'ArrowUp',
    [forward]: 'ArrowDown',
  };
  return swapped[key] ?? key;
}
