import type { LinkedPeerSpec, LinkedRebalanceResult } from './slider-validation-warn.js';
import { snapAndClamp } from './slider-value-scale.js';

/**
 * Rebalances a group of linked sliders so that `activeValue + sum(peerValues) === total`,
 * respecting each peer's `min`, `max`, `step`, `precision`, and `locked` flags.
 */
export function rebalanceLinkedValues(
  desiredActive: number,
  activeMin: number,
  activeMax: number,
  activeStep: number,
  activePrecision: number,
  peers: readonly LinkedPeerSpec[],
  total: number,
): LinkedRebalanceResult {
  const lockedSum = peers
    .filter((p) => p.locked)
    .reduce((acc, p) => acc + p.value, 0);
  const unlocked = peers.filter((p) => !p.locked);

  const minPeersSum = unlocked.reduce((acc, p) => acc + p.min, 0);
  const maxPeersSum = unlocked.reduce((acc, p) => acc + p.max, 0);

  const allowedActiveMin = Math.max(activeMin, total - lockedSum - maxPeersSum);
  const allowedActiveMax = Math.min(activeMax, total - lockedSum - minPeersSum);

  const { activeValue, constrained } = clampActiveValue(desiredActive, allowedActiveMin, allowedActiveMax, activeMin, activeMax, activeStep, activePrecision);

  const peerValues = peers.map((p) => p.value);
  if (unlocked.length === 0) {
    return { activeValue, peerValues, constrained };
  }

  const targetUnlockedSum = total - lockedSum - activeValue;
  const currentUnlockedSum = unlocked.reduce((acc, p) => acc + p.value, 0);
  const delta = targetUnlockedSum - currentUnlockedSum;

  if (Math.abs(delta) < 1e-9) {
    return { activeValue, peerValues, constrained };
  }

  // Iterative water-filling distribution so peers hitting min/max transfer remainder cleanly.
  const unlockedIndices: number[] = [];
  for (let i = 0; i < peers.length; i += 1) {
    if (!peers[i]!.locked) unlockedIndices.push(i);
  }

  const working = peerValues.slice();
  distributeRemainder(unlockedIndices, delta, unlockedIndices.slice(), peers, working);

  snapUnlockedPeers(unlockedIndices, peers, working);

  fixRoundingResidual(activeValue, working, total, unlockedIndices, peers);

  return { activeValue, peerValues: working, constrained };
}

/** Clamps the active value to the range its peers leave free. */
function clampActiveValue(desiredActive: number, allowedActiveMin: number, allowedActiveMax: number, activeMin: number, activeMax: number, activeStep: number, activePrecision: number) {
  let activeValue = desiredActive;
  let constrained = false;
  if (allowedActiveMin > allowedActiveMax) {
    activeValue = snapAndClamp(
      desiredActive,
      activeMin,
      activeMax,
      activeStep,
      activePrecision
    ).value;
    constrained = true;
  } else {
    if (activeValue < allowedActiveMin - 1e-9) {
      activeValue = allowedActiveMin;
      constrained = true;
    } else if (activeValue > allowedActiveMax + 1e-9) {
      activeValue = allowedActiveMax;
      constrained = true;
    }
    activeValue = snapAndClamp(
      activeValue,
      allowedActiveMin,
      allowedActiveMax,
      activeStep,
      activePrecision
    ).value;
  }
  return { activeValue, constrained };
}

/** Spreads the remaining delta across unlocked peers until each hits its bounds. */
function distributeRemainder(unlockedIndices: number[], remaining: number, activeSet: number[], peers: readonly LinkedPeerSpec[], working: number[]) {
  for (let iter = 0; iter < unlockedIndices.length + 2; iter += 1) {
    if (Math.abs(remaining) < 1e-9 || activeSet.length === 0) break;
    const weights = activeSet.map((idx) => {
      const p = peers[idx]!;
      return remaining < 0
        ? Math.max(0, working[idx]! - p.min)
        : Math.max(0, p.max - working[idx]!);
    });
    const weightSum = weights.reduce((a, b) => a + b, 0);
    if (weightSum <= 1e-9) break;

    const nextActive: number[] = [];
    let absorbed = 0;
    for (let k = 0; k < activeSet.length; k += 1) {
      const idx = activeSet[k]!;
      const p = peers[idx]!;
      const share = (remaining * weights[k]!) / weightSum;
      const rawNext = working[idx]! + share;
      const clamped = Math.min(p.max, Math.max(p.min, rawNext));
      absorbed += clamped - working[idx]!;
      working[idx] = clamped;
      if ((remaining < 0 && clamped > p.min + 1e-9) ||
        (remaining > 0 && clamped < p.max - 1e-9)) {
        nextActive.push(idx);
      }
    }
    remaining -= absorbed;
    activeSet = nextActive;
  }
  return { remaining, activeSet };
}

/** Snaps each unlocked peer to its step and precision. */
function snapUnlockedPeers(unlockedIndices: number[], peers: readonly LinkedPeerSpec[], working: number[]) {
  for (const idx of unlockedIndices) {
    const p = peers[idx]!;
    working[idx] = snapAndClamp(
      working[idx]!,
      p.min,
      p.max,
      p.step,
      p.precision
    ).value;
  }
}

/** Fixes the rounding residual on the last unlocked peer with headroom. */
function fixRoundingResidual(activeValue: number, working: number[], total: number, unlockedIndices: number[], peers: readonly LinkedPeerSpec[]) {
  const actualSum = activeValue + working.reduce((acc, v) => acc + v, 0);
  const residual = Number((total - actualSum).toFixed(6));
  if (Math.abs(residual) > 1e-9) {
    for (let i = unlockedIndices.length - 1; i >= 0; i -= 1) {
      const idx = unlockedIndices[i]!;
      const p = peers[idx]!;
      const candidate = snapAndClamp(
        working[idx]! + residual,
        p.min,
        p.max,
        p.step,
        p.precision
      ).value;
      if (Math.abs(candidate - working[idx]! - residual) < 1e-6) {
        working[idx] = candidate;
        break;
      }
    }
  }
}
