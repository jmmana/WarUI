/** The live region that reads progress when `announce` asks for it. */
import { LiveRegionController } from '../../../controllers/live-region.js';
import type { WarPinInput } from '../war-pin-input.js';

export function createController(host: WarPinInput): LiveRegionController {
  return new LiveRegionController(host);
}
