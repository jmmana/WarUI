/** Moves `id` to a 1-based `position`, clamped to the list. Returns a new array. */
export function moveRowTo(
  ids: readonly string[],
  id: string,
  position: number,
): string[] {
  const from = ids.indexOf(id);
  if (from < 0) return [...ids];
  const out = ids.filter((x) => x !== id);
  out.splice(Math.min(Math.max(position, 1), ids.length) - 1, 0, id);
  return out;
}

export interface RowReorder {
  /** Space on the drag handle. */
  grab(id: string): string;
  moveUp(): string;
  moveDown(): string;
  moveToStart(): string;
  moveToEnd(): string;
  moveToPosition(position: number): string;
  /** Space or Enter while grabbed. */
  drop(): { ids: string[]; announcement: string };
  /** Escape. */
  cancel(): { ids: string[]; announcement: string };
  isGrabbed(): boolean;
  ids(): readonly string[];
}

export function createRowReorder(
  initial: readonly string[],
  label: (id: string) => string = (id) => id,
): RowReorder {
  let ids = [...initial];
  let start: string[] = [...initial];
  let grabbed: string | undefined;
  const where = () => `${ids.indexOf(grabbed!) + 1} of ${ids.length}`;
  const move = (position: number) => {
    if (grabbed === undefined) return 'Nothing is grabbed.';
    const target = Math.min(Math.max(position, 1), ids.length);
    if (target === ids.indexOf(grabbed) + 1)
      return `${label(grabbed)} cannot move further. Position ${where()}.`;
    ids = moveRowTo(ids, grabbed, target);
    return `${label(grabbed)} moved to position ${where()}.`;
  };
  return {
    grab(id) {
      if (!ids.includes(id)) return 'Row not found.';
      grabbed = id;
      start = [...ids];
      return `Grabbed ${label(id)}, position ${where()}. Use the arrow keys to move, Space to drop, Escape to cancel.`;
    },
    moveUp: () => move(grabbed === undefined ? 0 : ids.indexOf(grabbed)),
    moveDown: () => move(grabbed === undefined ? 0 : ids.indexOf(grabbed) + 2),
    moveToStart: () => move(1),
    moveToEnd: () => move(ids.length),
    moveToPosition: (p) => move(p),
    drop() {
      if (grabbed === undefined)
        return { ids: [...ids], announcement: 'Nothing is grabbed.' };
      const announcement = `Dropped ${label(grabbed)} at position ${where()}.`;
      grabbed = undefined;
      return { ids: [...ids], announcement };
    },
    cancel() {
      if (grabbed === undefined)
        return { ids: [...ids], announcement: 'Nothing is grabbed.' };
      const name = label(grabbed);
      ids = [...start];
      grabbed = undefined;
      return {
        ids: [...ids],
        announcement: `Reorder cancelled. ${name} is back at its original position.`,
      };
    },
    isGrabbed: () => grabbed !== undefined,
    ids: () => ids,
  };
}
