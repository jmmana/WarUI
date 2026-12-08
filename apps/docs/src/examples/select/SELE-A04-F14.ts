import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F14',
  'Replacing Options Without Losing Selection',
  'Replacing the list keeps the selection and updates its label.',
  {
    options: plain,
    props: { value: 'Mint' },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Replace options': (el) =>
        (el.options = [{ value: 'Mint', label: 'Peppermint' }, 'Sage']),
    },
  },
);
