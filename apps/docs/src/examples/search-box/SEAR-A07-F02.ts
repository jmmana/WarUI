import type { WarSearchBox } from '@warlockcode/warui';
import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A07-F02',
  'Keyboard map',
  'Every key action is listed and reported.',
  {
    attributes: [
      ['label', 'Press keys here'],
      ['suggestions', 'Apple; Apricot'],
    ],
    readout: (box) => {
      const map = (box.constructor as typeof WarSearchBox).keymap;
      const last = box.eventLog
        .filter((entry) => entry.type === 'war-keydown')
        .pop();
      return `${last ? `last: ${JSON.stringify(last.detail)}` : 'last: none'}\n${map.map((item) => `${item.key}: ${item.action}`).join('\n')}`;
    },
  },
);
