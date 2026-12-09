import {
  createLayoutEngine,
  layoutHash,
  validateLayout,
  type LayoutEngine,
  type LayoutItem,
  type LayoutOperation,
  type LayoutValidation,
} from '@warlockcode/warui-core';

export const demoColumns = 12;

/** Eight items; every x and w is even, so 12 to 6 to 12 round-trips. */
export const baseLayout: readonly LayoutItem[] = [
  { id: 'a', x: 0, y: 0, w: 4, h: 2 },
  { id: 'b', x: 4, y: 0, w: 4, h: 2 },
  { id: 'c', x: 8, y: 0, w: 4, h: 1 },
  { id: 'd', x: 8, y: 1, w: 2, h: 2 },
  { id: 'e', x: 10, y: 1, w: 2, h: 1 },
  { id: 'f', x: 0, y: 2, w: 6, h: 1 },
  { id: 'g', x: 6, y: 2, w: 2, h: 2 },
  { id: 'h', x: 8, y: 3, w: 4, h: 1 },
];

/** Read-only mini-map of a layout. */
export function miniMap(
  doc: Document,
  items: readonly LayoutItem[],
  columns: number,
  label: string,
): HTMLElement {
  const figure = doc.createElement('figure');
  const caption = doc.createElement('figcaption');
  caption.textContent = label;
  const map = doc.createElement('div');
  map.setAttribute('role', 'img');
  map.setAttribute(
    'aria-label',
    `${label}: ${items
      .map(
        (i) => `${i.id} at column ${i.x + 1}, row ${i.y + 1}, ${i.w} by ${i.h}`,
      )
      .join('; ')}`,
  );
  map.style.cssText = `display:grid;grid-template-columns:repeat(${columns},1fr);grid-auto-rows:1.5rem;gap:2px;max-width:32rem`;
  for (const item of items) {
    const cell = doc.createElement('div');
    const hue =
      ([...String(item.id)].reduce((sum, c) => sum + c.charCodeAt(0), 0) * 47) %
      360;
    cell.textContent = String(item.label ?? item.id);
    cell.style.cssText = `grid-column:${item.x + 1} / span ${item.w};grid-row:${item.y + 1} / span ${item.h};background:hsl(${hue} 60% 85%);border:1px ${item.static ? 'dashed' : 'solid'} #666;font-size:.75rem;overflow:hidden;color:#000`;
    map.append(cell);
  }
  figure.append(caption, map);
  return figure;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(list: readonly T[], rng: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const held = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = held;
  }
  return copy;
}

/** Next operation of a seeded random stream, based on the engine's layout. */
export function randomOperation(
  rng: () => number,
  engine: LayoutEngine,
): LayoutOperation {
  const int = (n: number) => Math.floor(rng() * n);
  const layout = engine.getLayout();
  const columns = engine.getColumns();
  const target = layout[int(layout.length)];
  const roll = int(10);
  if (!target || roll === 0) {
    let id: string;
    do id = `n${int(1000)}`;
    while (layout.some((i) => i.id === id));
    return {
      type: 'add',
      item: { id, x: int(columns), y: int(12), w: 1 + int(3), h: 1 + int(2) },
    };
  }
  if (roll <= 4)
    return { type: 'move', id: target.id, x: int(columns), y: int(12) };
  if (roll <= 8)
    return { type: 'resize', id: target.id, w: 1 + int(4), h: 1 + int(3) };
  return layout.length > 4
    ? { type: 'remove', id: target.id }
    : { type: 'move', id: target.id, x: 0, y: 0 };
}

export interface LayoutWorkerCommand {
  requestId: number;
  type: 'run' | 'validate';
  columns: number;
  layout: LayoutItem[];
  operations: LayoutOperation[];
}

export type LayoutWorkerResponse =
  | { requestId: number; type: 'layout'; layout: LayoutItem[]; hash: string }
  | { requestId: number; type: 'validation'; validation: LayoutValidation }
  | { requestId: number; type: 'error'; message: string };

/** Shared by the worker and the main thread, so both run the same code. */
export function executeLayoutCommand(
  command: LayoutWorkerCommand,
): LayoutWorkerResponse {
  const { requestId, columns } = command;
  try {
    if (command.type === 'validate')
      return {
        requestId,
        type: 'validation',
        validation: validateLayout(command.layout, { columns }),
      };
    const engine = createLayoutEngine({ columns, layout: command.layout });
    for (const operation of command.operations) engine.apply(operation);
    const layout = engine.getLayout();
    return { requestId, type: 'layout', layout, hash: layoutHash(layout) };
  } catch (error) {
    return {
      requestId,
      type: 'error',
      message: error instanceof Error ? error.message : String(error),
    };
  }
}
