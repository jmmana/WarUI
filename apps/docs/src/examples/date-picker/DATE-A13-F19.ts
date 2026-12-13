import { zoneDemos } from '../../lib/datetime-demos-zones.js';
import { featureExample } from '../../lib/datetime-feature.js';

// Same behaviour as A12-F11 (shared zone engine), registered under its own ID.
export default featureExample('DATE-A13-F19', zoneDemos['DATE-A12-F11']!);
