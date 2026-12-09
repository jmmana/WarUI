import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F24',
  'RTL and Bidirectional Template Rendering',
  'Mixed-direction text stays isolated and the layout mirrors in RTL.',
  {
    attributes: [
      ['label', 'Name'],
      ['multiple', true],
    ],
    options: [
      { value: 1, label: 'مريم (QA)', description: 'qa@example.com', badge: 2 },
      { value: 2, label: 'דוד, Design', description: 'עיצוב' },
      { value: 3, label: 'Zoë', description: 'Engineering' },
    ],
    props: { value: [1, 2] },
    actions: {
      rtl: (el) => (el.dir = 'rtl'),
      ltr: (el) => (el.dir = 'ltr'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
