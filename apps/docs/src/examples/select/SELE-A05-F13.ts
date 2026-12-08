import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F13',
  'Search several fields',
  'Search by name or city: try "oslo".',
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
