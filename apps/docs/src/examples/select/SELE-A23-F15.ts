import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F15',
  'Clear, silently if you want',
  'A silent clear logs nothing.',
  {
    options: plain,
    props: { value: 'Mint' },
    actions: {
      clear: (el) => el.clear(),
      'clear silently': (el) =>
        (el.clear as (...a: unknown[]) => unknown).call(el, { silent: true }),
      reset: (el) => el.reset(),
    },
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
