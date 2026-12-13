import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F21',
  'Schema validation',
  'Any Standard Schema object validates the value.',
  {
    options: ['ok', 'bad'],
    props: {
      schema: {
        '~standard': {
          validate: (v: unknown) =>
            v === 'bad' ? { issues: [{ message: 'Not allowed' }] } : {},
        },
      },
    },
    attributes: [['value', 'bad']],
  },
);
