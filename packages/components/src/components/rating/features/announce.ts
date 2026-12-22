/** The live region that says the new value when `announce-change` is set. */
import { LiveRegionController } from '../../../controllers/live-region.js';
import type { WarRating } from '../war-rating.js';

/** Creates the live region of the rating. */
export function createController(host: WarRating): LiveRegionController {
  return new LiveRegionController(host, { debounce: 0 });
}
