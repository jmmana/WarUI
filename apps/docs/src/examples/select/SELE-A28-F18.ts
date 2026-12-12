import { selectEncodeState, selectDecodeState } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F18',
  'Shareable permalink of demo state',
  'The state round-trips through the URL hash.',
  {
    attributes: [['label', 'Shareable permalink of demo state']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const hash = selectEncodeState({ multiple: true, label: 'Ciudad' });
        return `${hash} -> ${JSON.stringify(selectDecodeState(hash))}`;
      })(),
  },
);
