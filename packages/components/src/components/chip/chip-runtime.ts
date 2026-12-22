import { type PropertyValues } from 'lit';
import { isDevMode } from '../../base/dev-warn.js';
import {
  DEFAULT_CHIP_RENDER_BUDGET_MS,
  observeChipSize,
  observeChipVisibility,
  systemChipClock,
  warChipTestHooks,
  type WarChipClock,
  type WarChipPerf,
  type WarChipTestPart,
} from './chip-reliability.js';
import { applyUpdateData } from '../../base/reliability-kit.js';
import { closeChipTooltipTimer } from './chip-tooltip.js';
import { closeChipRemoveTimer, hasChipFocus } from './chip-removal.js';
import type { WarChipHost } from './chip-host.js';
import { WarChip } from './war-chip.js';

/** Get chip clock. */
export function getChipClock(host: WarChipHost): WarChipClock {
  return host.clock ?? systemChipClock;
}

/** Is chip diagnostics on. */
export function isChipDiagnosticsOn(): boolean {
  return WarChip.diagnosticsEnabled || WarChip.development || isDevMode();
}

/** Emit chip warning. */
export function emitChipWarning(host: WarChipHost, message: string): void {
  if (isChipDiagnosticsOn()) host.warnings.push(message);
}

/** Get chip test id. */
export function getChipTestId(
  host: WarChipHost,
  part: WarChipTestPart,
): string | undefined {
  return warChipTestHooks.testId(part);
}

/** Get chip budget. */
export function getChipBudget(host: WarChipHost): number {
  const value = Number(host.renderBudget);
  return Number.isFinite(value) && value > 0
    ? value
    : DEFAULT_CHIP_RENDER_BUDGET_MS;
}

/** Render timing counters since the chip was created. */
export function getChipPerf(host: WarChipHost): WarChipPerf {
  const { renders, totalMs, lastMs, maxMs, overBudget, layoutReads } =
    host.stats;
  return {
    renders,
    lastMs,
    maxMs,
    averageMs: renders === 0 ? 0 : totalMs / renders,
    budgetMs: getChipBudget(host),
    overBudget,
    layoutReads,
  };
}

/** Applies multiple property changes in one batched render; unknown keys are ignored. */
export function updateChipData(
  host: WarChipHost,
  changes: Readonly<Record<string, unknown>>,
): Promise<boolean> {
  applyUpdateData(host, WarChip.properties, changes, (message) =>
    emitChipWarning(host, message),
  );
  return host.updateComplete;
}

/** Removes the chip, clears timers/observers/logs and restores focus to `focusReturn`. */
export function applyChipDestroy(host: WarChipHost): void {
  let focused = hasChipFocus(host);
  if (!focused) {
    try {
      focused = host.matches(':focus-within');
    } catch {
      focused = false;
    }
  }
  closeChipTooltipTimer(host);
  closeChipRemoveTimer(host);
  if (host.announceTimer !== undefined) {
    getChipClock(host).clearTimeout(host.announceTimer);
    host.announceTimer = undefined;
  }
  host.announceQueue = [];
  host.remove();
  closeChipObservers(host);
  host.log.clear();
  host.warnings.clear();
  if (focused && host.focusReturn?.isConnected) host.focusReturn.focus();
}

/** Sync chip observers. */
export function syncChipObservers(host: WarChipHost): void {
  closeChipObservers(host);
  if (!host.isConnected) return;
  if (host.lazyParts && !host.partsReady) {
    host.stopVisible = observeChipVisibility(host, (visible) => {
      if (visible) {
        host.partsObserved = true;
        host.partsReady = true;
        host.stopVisible?.();
        host.stopVisible = undefined;
      }
    });
    if (host.partsReady) {
      host.stopVisible?.();
      host.stopVisible = undefined;
    }
  }
  if (host.resizeMode === 'observe' || host.resizeMode === 'adapt') {
    host.stopSize = observeChipSize(host, (size) => {
      // Hidden containers report 0x0 and perform no work.
      if (size.width === 0 && size.height === 0) return;
      if (
        host.lastSize &&
        host.lastSize.width === size.width &&
        host.lastSize.height === size.height
      ) {
        return;
      }
      host.lastSize = size;
      host.compact =
        host.resizeMode === 'adapt' &&
        host.minSize > 0 &&
        size.width < host.minSize;
    });
  }
}

/** Close chip observers. */
export function closeChipObservers(host: WarChipHost): void {
  host.stopVisible?.();
  host.stopVisible = undefined;
  host.stopSize?.();
  host.stopSize = undefined;
}

/** Can chip update. */
export function canChipUpdate(
  host: WarChipHost,
  changed: PropertyValues,
): boolean {
  if (!host.paused) {
    host.heldChanges.clear();
    return true;
  }
  for (const key of changed.keys()) host.heldChanges.set(key, true);
  return false;
}
