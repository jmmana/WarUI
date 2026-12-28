import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { WarDockManager } from '../war-dock-manager.js';
import { getShares, getSplitKey, getSplits } from './model.js';
import { getResizeHost } from './session.js';
import { getWeights } from './units.js';

/** How many states of one split are remembered to tell an echo apart. */
const KEPT = 60;

interface Baseline {
  /** The weights `reset` goes back to. */
  initial: Map<string, number[]>;
  /** The sizes this dock showed or sent, which the app may send back. */
  known: Map<string, Set<string>>;
  layout?: DockLayout | null;
}

const baselines = new WeakMap<WarDockManager, Baseline>();

function getBaseline(host: WarDockManager): Baseline {
  let baseline = baselines.get(host);
  if (!baseline) {
    baseline = { initial: new Map(), known: new Map() };
    baselines.set(host, baseline);
  }
  return baseline;
}

/** Remembers the sizes a layout has, without changing what `reset` uses. */
export function setKnown(
  host: WarDockManager,
  layout: DockLayout | null,
): void {
  const { known } = getBaseline(host);
  for (const node of getSplits(layout)) {
    const key = getSplitKey(node);
    const states = known.get(key) ?? new Set<string>();
    known.set(key, states.add(JSON.stringify(getShares(node))));
    if (states.size > KEPT) states.delete(states.values().next().value!);
  }
}

/**
 * Keeps the sizes `reset` goes back to. A split the app assigns with sizes the
 * dock never had takes those; a change sent back by the app changes nothing.
 */
export function syncInitial(host: WarDockManager): void {
  const baseline = getBaseline(host);
  const { current } = getResizeHost(host);
  const isAssigned = host.layout !== baseline.layout;
  baseline.layout = host.layout;
  for (const node of getSplits(current)) {
    const key = getSplitKey(node);
    const isNew =
      isAssigned &&
      !baseline.known.get(key)?.has(JSON.stringify(getShares(node)));
    if (isNew || !baseline.initial.has(key))
      baseline.initial.set(key, getWeights(node));
  }
  setKnown(host, current);
}

/** The weights a split goes back to with `reset`. */
export function getInitial(host: WarDockManager, key: string): number[] {
  return getBaseline(host).initial.get(key) ?? [];
}
