import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F15',
  'Imperative validation',
  'Call reportValidity from code.',
  {
    attributes: [
      ['required', true],
      ['validate-on', 'always'],
    ],
    actions: {
      reportValidity: (e) => {
        e.dataset.valid = String(e.reportValidity());
      },
      reset: (e) => e.reset(),
    },
    state: (e) => `valid: ${e.dataset.valid ?? 'not checked'}`,
  },
);
