import { selectMirror } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F23',
  'RTL mirroring of states and adornments',
  'Sides and directional icons mirror; the check mark does not.',
  {
    attributes: [['label', 'RTL mirroring of states and adornments']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectMirror('rtl').prefixSide,
        selectMirror('rtl').flipIcon('chevron'),
        selectMirror('rtl').flipIcon('check'),
      ]),
  },
);
