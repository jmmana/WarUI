import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F10',
  'Async validators with pending state and cancellation',
  'Picking a suffix asks a fake server; stale checks are aborted and submit waits.',
  {
    attributes: [['label', 'Suffix']],
    form: true,
    options: ['alpha', 'beta', 'taken'],
    props: {
      asyncDebounce: 200,
      asyncValidators: [
        (value: unknown, signal: AbortSignal) =>
          new Promise<string>((resolve) => {
            const timer = setTimeout(
              () => resolve(value === 'taken' ? 'Already in use' : ''),
              500,
            );
            signal.addEventListener('abort', () => clearTimeout(timer));
          }),
      ],
    },
    state: (el) => `pending: ${String(el.asyncPending)}`,
  },
);
