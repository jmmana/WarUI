/* ---------------------- F09/F10 keyboard moves ---------------------- */

export interface WarPivotGridMoveTarget {
  area: string;
  allowed: boolean;
  reason?: string;
}


/** Valid targets for a chip, with a reason when one is disallowed. */
export function getMoveTargets(
  isMeasure: boolean,
  areas: readonly string[] = ['rows', 'columns', 'values', 'filters'],
): WarPivotGridMoveTarget[] {
  return areas.map((area) => {
    if (isMeasure && area === 'filters')
      return { area, allowed: false, reason: 'A measure cannot be a filter' };
    if (!isMeasure && area === 'values') return { area, allowed: true };
    return { area, allowed: true };
  });
}


/** Keyboard pick-up state machine: pick up, choose an area, drop or cancel. */
export class WarPivotGridPickup {
  active:
    { id: string; from: string; index: number; target: string } | undefined;
  constructor(private readonly areas: readonly string[]) {}
  pick(id: string, from: string, index: number): void {
    this.active = { id, from, index, target: from };
  }
  step(delta: 1 | -1): string | undefined {
    if (!this.active) return undefined;
    const i = this.areas.indexOf(this.active.target);
    const n = this.areas.length;
    this.active.target = this.areas[(i + delta + n) % n] as string;
    return this.active.target;
  }
  drop(): { id: string; area: string } | undefined {
    const a = this.active;
    this.active = undefined;
    return a ? { id: a.id, area: a.target } : undefined;
  }
  cancel(): { id: string; area: string; index: number } | undefined {
    const a = this.active;
    this.active = undefined;
    return a ? { id: a.id, area: a.from, index: a.index } : undefined;
  }
}


/** Returns the new index of an item after a keyboard reorder. */
export function getReorderIndex(
  index: number,
  size: number,
  command: 'first' | 'left' | 'right' | 'last',
): { index: number; disabled?: string } {
  const to =
    command === 'first'
      ? 0
      : command === 'last'
        ? size - 1
        : command === 'left'
          ? index - 1
          : index + 1;
  if (to < 0 || to > size - 1 || to === index)
    return {
      index,
      disabled:
        command === 'first' || command === 'left'
          ? 'Already first'
          : 'Already last',
    };
  return { index: to };
}


/** Returns the reorder direction a key stands for, if any. */
export function getReorderKey(
  key: string,
  modifier: 'Alt' | 'Ctrl+Shift',
  e: { altKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean },
  rtl = false,
): 'left' | 'right' | undefined {
  const ok =
    modifier === 'Alt'
      ? !!e.altKey && !e.ctrlKey
      : !!e.ctrlKey && !!e.shiftKey && !e.altKey;
  if (!ok) return undefined;
  const dec = rtl ? 'ArrowRight' : 'ArrowLeft';
  const inc = rtl ? 'ArrowLeft' : 'ArrowRight';
  if (key === 'ArrowUp' || key === dec) return 'left';
  if (key === 'ArrowDown' || key === inc) return 'right';
  return undefined;
}
