/** A card dragged over a collapsed lane opens it, when `expandOnHover` asks. */
import type { ApiContext } from './api-context.js';
import { handleLane } from './api-lanes.js';
import { getBoardUi } from './board-state.js';

const DEFAULT_DELAY = 600;

/** Returns the collapsed lane under a point of the window. */
function getShutLane(
  context: ApiContext,
  x: number,
  y: number,
): string | undefined {
  const { host } = context;
  const { collapsedLanes } = getBoardUi(host);
  for (const lane of host.renderRoot.querySelectorAll('.war-kanban-lane')) {
    const box = lane.getBoundingClientRect();
    const isOver =
      x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    const id =
      lane.querySelector<HTMLElement>('[data-lane-id]')?.dataset['laneId'];
    if (isOver && id !== undefined && collapsedLanes.has(id)) return id;
  }
  return undefined;
}

/** Returns the pointer and drag-end hooks that time the opening. */
export function createHoverOpen(context: ApiContext): {
  hover: (x: number, y: number) => void;
  stop: () => void;
} {
  const option = context.options.expandOnHover;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let over: string | undefined;
  const stop = (): void => {
    clearTimeout(timer);
    over = undefined;
  };
  context.cleanups.push(stop);
  return {
    stop,
    hover: (x, y) => {
      if (!option) return;
      const id = getShutLane(context, x, y);
      if (id === over) return;
      stop();
      if (id === undefined) return;
      over = id;
      const delay = option === true ? DEFAULT_DELAY : option;
      timer = setTimeout(() => void handleLane(context, id, false), delay);
    },
  };
}
