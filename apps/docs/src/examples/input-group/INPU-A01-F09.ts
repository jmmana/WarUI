import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F09',
  'Character counter and status addon',
  'The counter and status icon follow what is typed.',
  {
    attributes: [
      ['label', 'Handle'],
      ['counter', '10'],
      ['status-icon', true],
    ],
    setup: ({ g }) => {
      g.addEventListener(
        'war-input',
        () =>
          (g.status =
            g.value.length > 10
              ? 'error'
              : g.value.length > 7
                ? 'warning'
                : 'success'),
      );
    },
    code: "g.addEventListener('war-input', () => (g.status = g.value.length > 10 ? 'error' : g.value.length > 7 ? 'warning' : 'success'));",
  },
);
