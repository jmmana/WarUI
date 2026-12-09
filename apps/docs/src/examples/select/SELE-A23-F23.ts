import { selectDemo, plain, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F23',
  'Bulk changes in one event',
  'Select all, invert or deselect all, capped at three.',
  {
    options: plain,
    attributes: [multi],
    props: { maxSelected: 3 },
    actions: {
      'select all': (el) =>
        (el.dataset.result = JSON.stringify(
          (el.selectAllOptions as (...a: unknown[]) => unknown).call(el),
        )),
      invert: (el) =>
        (el.dataset.result = JSON.stringify(
          (el.invertSelection as (...a: unknown[]) => unknown).call(el),
        )),
      'deselect all': (el) =>
        (el.dataset.result = JSON.stringify(
          (el.deselectAll as (...a: unknown[]) => unknown).call(el),
        )),
    },
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
