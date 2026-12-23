export type DashboardDragEndReason = 'pointercancel' | 'lostcapture' | 'blur' | 'hidden' | 'unmount' | 'escape' | 'drop';


/** F22: one-pointer drag session that survives interruptions. */
export function dashboardCreateDragSession() {
  let pointer: number | null = null;
  let ended: DashboardDragEndReason | null = null;
  return {
    begin(pointerId: number): boolean {
      if (pointer !== null) return false;
      pointer = pointerId;
      ended = null;
      return true;
    },
    accepts: (pointerId: number) => pointer === pointerId,
    end(reason: DashboardDragEndReason): { commit: boolean } | null {
      if (pointer === null) return null;
      pointer = null;
      ended = reason;
      return { commit: reason === 'drop' };
    },
    active: () => pointer !== null,
    lastReason: () => ended,
  };
}


export interface DashboardDragState {
  id: string;
  origin: { x: number; y: number };
  cell: { x: number; y: number };
}


/** F25: programmatic drag control. */
export function dashboardCreateDragController(
  position: (id: string) => { x: number; y: number } | undefined,
  commit: (id: string, cell: { x: number; y: number }) => void,
) {
  let state: DashboardDragState | null = null;
  return {
    start(id: string): boolean {
      const origin = position(id);
      if (!origin || state) return false;
      state = { id, origin, cell: { ...origin } };
      return true;
    },
    move(cell: { x: number; y: number }): boolean {
      if (!state) return false;
      state = { ...state, cell: { ...cell } };
      return true;
    },
    drop(): boolean {
      if (!state) return false;
      commit(state.id, state.cell);
      state = null;
      return true;
    },
    cancel(): boolean {
      if (!state) return false;
      state = null;
      return true;
    },
    state: (): DashboardDragState | null => state,
  };
}


/** F26: coalesce updates to one per frame. */
export function dashboardCreateFrameBatcher(
  raf: (fn: () => void) => unknown,
  run: (latest: { x: number; y: number }) => void,
) {
  let latest: { x: number; y: number } | null = null;
  let queued = false;
  return {
    push(point: { x: number; y: number }) {
      latest = point;
      if (queued) return;
      queued = true;
      raf(() => {
        queued = false;
        if (latest) run(latest);
      });
    },
  };
}


/** F26: spatial hash for collision candidates. */
export function dashboardCreateSpatialIndex(
  items: ReadonlyArray<{ id: string; x: number; y: number; w: number; h: number }>,
  bucket = 4,
) {
  const grid = new Map<string, string[]>();
  const key = (cx: number, cy: number) => `${cx},${cy}`;
  const cells = (r: { x: number; y: number; w: number; h: number }) => {
    const out: string[] = [];
    for (let cx = Math.floor(r.x / bucket); cx <= Math.floor((r.x + r.w - 1) / bucket); cx++)
      for (let cy = Math.floor(r.y / bucket); cy <= Math.floor((r.y + r.h - 1) / bucket); cy++)
        out.push(key(cx, cy));
    return out;
  };
  for (const item of items)
    for (const k of cells(item)) grid.set(k, [...(grid.get(k) ?? []), item.id]);
  return {
    query(rect: { x: number; y: number; w: number; h: number }): string[] {
      const ids = new Set<string>();
      for (const k of cells(rect)) for (const id of grid.get(k) ?? []) ids.add(id);
      return [...ids].filter((id) => {
        const i = items.find((p) => p.id === id)!;
        return i.x < rect.x + rect.w && rect.x < i.x + i.w && i.y < rect.y + rect.h && rect.y < i.y + i.h;
      });
    },
  };
}
