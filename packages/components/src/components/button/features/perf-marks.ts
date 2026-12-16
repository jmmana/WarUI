/** Performance marks (`perf-marks`): local User Timing marks for mount, render and activation. */
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

/** Marks an activation. */
export function emitActivationMark(host: WarButton): void {
  if (host.perfMarks) performance.mark('war-btn:activate');
}

/** Marks mount and every render. */
export function createController(host: WarButton): WarFeatureController {
  return {
    hostConnected() {
      if (host.perfMarks) performance.mark('war-btn:mount');
    },
    updated() {
      if (host.perfMarks) performance.mark('war-btn:render');
    },
  };
}
