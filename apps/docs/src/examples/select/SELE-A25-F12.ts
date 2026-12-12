import { selectPortalPlan } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F12',
  'SSR-safe portals and overlays',
  'The portal mounts only on the client and only when open.',
  {
    attributes: [['label', 'SSR-safe portals and overlays']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectPortalPlan(false, true),
        selectPortalPlan(true, false),
        selectPortalPlan(true, true),
      ]),
  },
);
