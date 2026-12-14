import { selectDemo, people } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F11',
  'Pre-indexed search keys',
  'Normalized keys are built once and reused for every query.',
  {
    options: people,
    props: { searchFields: ['label', 'description'] },
    attributes: [
      ['index-search', true],
      ['searchable', true],
    ],
    events: ['war-index-built'],
  },
);
