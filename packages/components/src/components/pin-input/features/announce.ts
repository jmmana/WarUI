/** The live region that reads progress when `announce` asks for it. */
import { LiveRegionController } from '../../../controllers/live-region.js';
import type { WarPinInput } from '../war-pin-input.js';

/** Creates the live region of the pin input. */
export function createController(host: WarPinInput): LiveRegionController {
  return new LiveRegionController(host);
}
