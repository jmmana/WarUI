import { selectDemo, plain, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F07',
  'Remove event',
  'Remove with the cross, Backspace or code.',
  {
    options: plain,
    attributes: [multi],
    props: { value: ['Basil', 'Mint', 'Thyme'] },
    actions: {
      'remove Mint': (el) =>
        (el.deselectValues as (...a: unknown[]) => unknown).call(el, ['Mint']),
    },
    events: ['war-remove'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
