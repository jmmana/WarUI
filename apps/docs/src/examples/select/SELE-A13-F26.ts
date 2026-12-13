import { auditSelectAccessibility } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F26',
  'Local accessibility audit panel (no telemetry)',
  'Runs checks on the device and reports failures; nothing is sent anywhere.',
  {
    attributes: [['label', 'Local accessibility audit panel (no telemetry)']],
    options: ['One', 'Two', 'Three'],
    state: () => `'see findings below'`,
  },
);
