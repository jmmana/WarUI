import { selectDemo } from '../../lib/select-demo-kit.js';

const towns = ['Cafe Town', 'Café Noir', 'CAFÉ Uno', 'Zürich', 'Zurich West'];

export default selectDemo(
  'SELE-A18-F08',
  'Accent-insensitive search matching',
  '"cafe" finds "Café" unless accents matter; the highlight stays on the original letters.',
  {
    attributes: [
      ['label', 'Place'],
      ['searchable', true],
    ],
    options: towns,
    actions: {
      'ignore accents and case': (el) => (
        (el.accentSensitive = false),
        (el.caseSensitive = false)
      ),
      'accents matter': (el) => (el.accentSensitive = true),
      'case matters': (el) => (el.caseSensitive = true),
      'starts with': (el) => (el.matchMode = 'starts-with'),
      contains: (el) => (el.matchMode = 'contains'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
