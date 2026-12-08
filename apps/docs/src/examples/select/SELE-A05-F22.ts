import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F22',
  'Locale-aware matching',
  'With the Turkish locale "ışık" finds IŞIK.',
  {
    attributes: [
      ['searchable', true],
      ['locale', 'tr'],
    ],
    options: ['IŞIK', 'İzmir', 'Ankara'],
  },
);
