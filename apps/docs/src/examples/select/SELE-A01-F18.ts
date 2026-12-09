import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F18',
  'Veto a change',
  'war-before-change is cancelled for Cherry.',
  {
    events: ['war-change'],
    state: (e) => `value: ${JSON.stringify(e.value)}`,
    setup: (e) =>
      e.addEventListener('war-before-change', (event) => {
        if (
          (event as CustomEvent<{ value: unknown }>).detail.value === 'cherry'
        )
          event.preventDefault();
      }),
  },
);
