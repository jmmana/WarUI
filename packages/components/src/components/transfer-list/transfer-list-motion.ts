import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleC } from './transfer-list-model.js';
import type { TransferKey } from './transfer-model.js';

/** Executes movedMark for WarTransferList. */
export function handleMovedMark(host: TransferListHost, to: string, keys: readonly TransferKey[]): void {
  const internals = getTransferListInternals(host);
  void to;
  for (const k of keys) internals.moved.add(handleC(host, k));
  setTimeout(() => {
    internals.moved.clear();
    host.requestUpdate();
  }, host.animationDuration + 1000);
}

/** Computes reducedMotionActive for WarTransferList. */
export function getReducedMotionActive(host: TransferListHost): boolean {
  if (host.reducedMotion === 'always') return true;
  if (host.reducedMotion === 'never') return false;
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Executes getSinglePointerAlternatives for WarTransferList. */
export function getSinglePointerAlternatives(host: TransferListHost): string[] {
  return [
    'buttons',
    ...(host.transferOnDoubleClick || host.doubleClickToMove
      ? ['doubleClick']
      : []),
    ...(host.itemMoveButton ? ['itemMoveButton'] : []),
    ...(host.showMoveButtons ? ['orderButtons'] : []),
  ];
}

/** Executes animEnd for WarTransferList. */
export function handleAnimEnd(host: TransferListHost, count: number): void {
  const internals = getTransferListInternals(host);
  const ms =
    host.animation === 'none' || host.reducedMotionActive
      ? 0
      : host.animationDuration +
        host.animationStagger * Math.max(0, count - 1);
  setTimeout(() => {
    internals.entering.clear();
    host.requestUpdate();
    handleFire(host, 'transferanimationend', 'onTransferAnimationEnd', { count });
  }, ms);
}
