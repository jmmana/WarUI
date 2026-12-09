import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F21',
  'on, off and once',
  'The once listener runs a single time.',
  {
    options: plain,
    actions: {
      'listen once': (el) =>
        (el.once as (...a: unknown[]) => unknown).call(
          el,
          'change',
          () => (el.dataset.result = 'once ran'),
        ),
      'set Mint': (el) => el.setValue('Mint'),
      'set Basil': (el) => el.setValue('Basil'),
    },
    state: (el) =>
      `result: ${el.dataset.result ?? '—'} · value: ${JSON.stringify(el.getValue())}`,
  },
);
