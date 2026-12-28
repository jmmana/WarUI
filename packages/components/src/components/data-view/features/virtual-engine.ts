/**
 * What `virtualization` and `applyTransaction()` need: the window of a virtual
 * list by the item sizes asked for, its range events and the keyed updates.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle.
 */
import { applyTransaction } from '../perfharness.js';
import { engineWindow } from '../virtualengine-layout.js';
import { retainFocused } from '../virtualkeys.js';
import { sizedWindow } from '../virtualoffsets-index.js';
import { getDrawnColumns } from '../virtualcolumns.js';
import { measureItemHeight } from '../virtualoffsets-measure.js';
import { getLargeSorted } from '../virtualsort.js';

/** One value of every module of the feature. */
export const virtualEngineParts = [
  applyTransaction,
  engineWindow,
  retainFocused,
  sizedWindow,
  measureItemHeight,
  getDrawnColumns,
  getLargeSorted,
] as const;
