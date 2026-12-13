import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F23',
  'Created value validation',
  'createValidator rejects entries inline.',
  {
    options: ['ana@example.org'],
    props: {
      createValidator: (t: string) => (t.includes('@') ? null : 'Not an email'),
    },
    attributes: [
      ['creatable', true],
      ['searchable', true],
    ],
  },
);
