import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F14',
  'Focus and blur methods',
  'Focus, focus and open, or blur.',
  {
    options: plain,
    actions: {
      focus: (el) => el.focus(),
      'focus and open': (el) =>
        (el.focus as (...a: unknown[]) => unknown).call(el, { open: true }),
      blur: (el) => el.blur(),
    },
    events: ['war-focus', 'war-blur'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
