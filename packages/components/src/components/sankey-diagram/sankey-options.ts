/** Reaches the on-demand options of a sankey diagram. */
import type { WarElement } from '../../base/war-element.js';
import { getSankeyHost } from './sankey-host.js';
import type * as Options from './features/options.js';

/** The options module; absent until a property of one of them is set. */
export function getFlowOptions(diagram: WarElement): typeof Options | undefined {
  return getSankeyHost(diagram).feature<typeof Options>('options');
}
