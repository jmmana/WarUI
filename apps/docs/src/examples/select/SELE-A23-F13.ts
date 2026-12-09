import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F13',
  'Open, close and toggle',
  'Drive the list and read the result.',
  {
    options: plain,
    actions: {
      open: (el) => (el.dataset.result = JSON.stringify(el.show())),
      toggle: (el) => el.toggle(),
      'is open': (el) =>
        (el.dataset.result = JSON.stringify(
          (el.isOpen as (...a: unknown[]) => unknown).call(el),
        )),
    },
    state: (el) =>
      `result: ${el.dataset.result ?? '—'} · value: ${JSON.stringify(el.getValue())}`,
  },
);
