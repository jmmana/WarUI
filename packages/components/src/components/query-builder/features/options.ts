/** Options that come from a function: loaded when a rule first needs them. */
import type { WarQueryBuilder } from '../war-query-builder.js';
import { OptionsController } from '../query-builder-options.js';

/** Creates the option cache of one builder. */
export function createController(host: WarQueryBuilder): OptionsController {
  return new OptionsController(host);
}
