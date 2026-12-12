import { selectMirrorsInRtl } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F12',
  'Directional icon mirroring rules',
  'Only directional icons flip in RTL.',
  {
    attributes: [['label', 'Directional icon mirroring rules']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `arrow-next: ${String(selectMirrorsInRtl('arrow-next'))}, check: ${String(selectMirrorsInRtl('check'))}`,
  },
);
