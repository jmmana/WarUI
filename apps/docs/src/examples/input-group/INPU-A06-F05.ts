import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F05',
  'Controlled and uncontrolled values',
  'A controlled group changes only when the host writes the value.',
  {
    attributes: [
      ['label', 'Upper case only'],
      ['controlled', true],
    ],
    setup: ({ g, log }) => {
      g.addEventListener('war-input', (event) => {
        const next = (event as CustomEvent<{ values: Record<string, string> }>)
          .detail.values.value!;
        if (!/\d/.test(next)) g.value = next.toUpperCase();
        else log('host rejected a digit');
      });
    },
    code: "g.addEventListener('war-input', (event) => { const next = (event as CustomEvent<{ values: Record<string, string> }>).detail.values.value!; if (!/\\d/.test(next)) g.value = next.toUpperCase(); else log('host rejected a digit'); });",
  },
);
