import { selectDemo, plain, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F18',
  'Refresh keeping the selection',
  'Refreshing reports values that vanished.',
  {
    options: plain,
    attributes: [multi],
    props: { value: ['Mint', 'Thyme'] },
    actions: {
      'drop Thyme': (el) => {
        el.options = plain.filter((p) => p !== 'Thyme');
        setTimeout(
          () =>
            void (el.refresh as () => Promise<unknown>)
              .call(el)
              .then((r) => (el.dataset.result = JSON.stringify(r))),
        );
      },
    },
    state: (el) =>
      `result: ${el.dataset.result ?? '—'} · value: ${JSON.stringify(el.getValue())}`,
  },
);
