import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F11',
  title: 'DOM node recycling pool',
  description: 'Reset and reuse elements in a bounded pool.',
  expectedBehavior:
    'Release returns an element to the pool; acquire reuses it. Reuse and discard counts are shown.',
  controls: [text('max', 'Pool size', '4')],
  code: 'const pool = createToastPool({ create, reset, max: 4 });',
  run({ button, log, region, values }) {
    button('Cycle elements', async () => {
      const { createToastPool } = await import('@warlockcode/warui');
      const pool = createToastPool({
        create: () => region.ownerDocument.createElement('div'),
        reset: (el) => el.replaceChildren(),
        max: Number(values.max),
      });
      for (let round = 0; round < 3; round += 1) {
        const held = Array.from({ length: 6 }, () => pool.acquire());
        for (const el of held) pool.release(el);
      }
      log(JSON.stringify(pool.stats) + ` free ${pool.size}`);
    });
  },
});
