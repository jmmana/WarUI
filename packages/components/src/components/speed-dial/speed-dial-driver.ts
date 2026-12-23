import { fabTesting } from '../fab/fab-testing.js';
import type { WarSpeedDial } from './war-speed-dial.js';

/** Test driver that uses the public surface of the element. */
export function createSpeedDialDriver(dial: WarSpeedDial) {
  return fabTesting(dial);
}
