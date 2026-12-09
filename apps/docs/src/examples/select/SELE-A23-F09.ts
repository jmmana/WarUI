import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F09',
  'Cancellable before-change',
  'Thyme is vetoed.',
  {
    options: plain,
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) =>
      el.addEventListener('war-before-change', (e) => {
        if ((e as CustomEvent<{ value: unknown }>).detail.value === 'Thyme')
          e.preventDefault();
      }),
  },
);
