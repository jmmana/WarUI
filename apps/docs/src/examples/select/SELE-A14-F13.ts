import { selectWorkerFilter, type SelectWorkerLike } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F13',
  'Opt-in Web Worker filtering',
  'Filtering runs in a worker when enabled and falls back on error.',
  {
    attributes: [['label', 'Opt-in Web Worker filtering']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void (async () => {
        const labels = Array.from({ length: 1000 }, (_, i) => `Log ${i}`);
        const broken: SelectWorkerLike = {
          onmessage: null,
          onerror: null,
          terminate: () => undefined,
          postMessage: () => {
            queueMicrotask(() => broken.onerror?.(new Error('boom')));
          },
        };
        const run = selectWorkerFilter(labels, {
          filterWorker: true,
          create: () => broken,
        });
        const r = await run('Log 99');
        return `${r.hits.length} hits via ${r.where} after worker error`;
      })().then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
