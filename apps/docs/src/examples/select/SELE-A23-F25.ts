import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F25',
  'Ready and destroy',
  'Wait until ready, then remove the control.',
  {
    options: plain,
    actions: {
      'when ready': (el) =>
        void (el.whenReady as () => Promise<void>)
          .call(el)
          .then(() => (el.dataset.result = 'ready')),
      destroy: (el) => (el.destroy as (...a: unknown[]) => unknown).call(el),
    },
    events: ['war-destroy'],
    state: (el) =>
      `result: ${el.dataset.result ?? '—'} · value: ${JSON.stringify(el.getValue())}`,
  },
);
