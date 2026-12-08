import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F14',
  'Weighted ranking',
  'Name matches outrank city matches: search "york".',
  {
    attributes: [['searchable', true]],
    options: [
      { label: 'Ada', city: 'York' },
      { label: 'York Smith', city: 'Oslo' },
      { label: 'Grace', city: 'Lima' },
    ],
    props: { searchFields: ['label', 'city'] },
  },
);
