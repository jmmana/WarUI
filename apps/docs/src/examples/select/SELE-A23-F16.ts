import { selectDemo, plain, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F16',
  'Select and deselect by value',
  'Unknown values are reported.',
  {
    options: plain,
    attributes: [multi],
    actions: {
      add: (el) =>
        (el.dataset.result = JSON.stringify(
          (el.selectValues as (...a: unknown[]) => unknown).call(el, [
            'Mint',
            'Sage',
          ]),
        )),
      replace: (el) =>
        (el.dataset.result = JSON.stringify(
          (el.selectValues as (...a: unknown[]) => unknown).call(
            el,
            ['Basil'],
            { mode: 'replace' },
          ),
        )),
      deselect: (el) =>
        (el.dataset.result = JSON.stringify(
          (el.deselectValues as (...a: unknown[]) => unknown).call(el, [
            'Basil',
          ]),
        )),
    },
    state: (el) =>
      `result: ${el.dataset.result ?? '—'} · value: ${JSON.stringify(el.getValue())}`,
  },
);
