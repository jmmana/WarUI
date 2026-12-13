import type { TransferKey } from './transfer-model.js';

/** Moves keys to an index of the remaining list, keeping pinned items in place. */
export function transferReorder(
  list: readonly TransferKey[],
  moving: readonly TransferKey[],
  toIndex: number,
  canon: (key: TransferKey) => unknown,
  pinned: (key: TransferKey) => boolean = () => false,
): TransferKey[] {
  const set = new Set(moving.map(canon));
  const moved = list.filter((k) => set.has(canon(k)) && !pinned(k));
  const rest = list.filter((k) => !set.has(canon(k)) || pinned(k));
  const loose = rest.filter((k) => !pinned(k));
  const at = Math.max(0, Math.min(toIndex, loose.length));
  const order = [...loose.slice(0, at), ...moved, ...loose.slice(at)];
  const out: TransferKey[] = [];
  let i = 0;
  for (const key of list) out.push(pinned(key) ? key : order[i++]);
  return out;
}

/** Shifts the checked keys one step (or to an edge); pinned keys never move. */
export function transferShift(
  list: readonly TransferKey[],
  chosen: readonly TransferKey[],
  step: 'up' | 'down' | 'top' | 'bottom',
  canon: (key: TransferKey) => unknown,
  pinned: (key: TransferKey) => boolean = () => false,
): TransferKey[] {
  const set = new Set(chosen.map(canon));
  const sel = (k: TransferKey): boolean => set.has(canon(k)) && !pinned(k);
  if (step === 'top' || step === 'bottom') {
    const moved = list.filter(sel);
    return transferReorder(
      list,
      moved,
      step === 'top' ? 0 : list.length,
      canon,
      pinned,
    );
  }
  const out = [...list];
  const order =
    step === 'up'
      ? out.map((_, i) => i)
      : out.map((_, i) => out.length - 1 - i);
  const d = step === 'up' ? -1 : 1;
  for (const i of order) {
    const j = i + d;
    const a = out[i];
    const b = out[j];
    if (j < 0 || j >= out.length || !sel(a) || b === undefined) continue;
    if (sel(b) || pinned(b)) continue;
    out[i] = b;
    out[j] = a;
  }
  return out;
}

/** Pixels per frame for a pointer at `distance` from an edge zone. */
export function transferAutoScrollSpeed(
  distance: number,
  edge: number,
  max: number,
): number {
  if (distance < 0 || distance >= edge || edge <= 0) return 0;
  const closeness = 1 - distance / edge;
  return Math.min(max, Math.max(1, Math.round(max * closeness)));
}
