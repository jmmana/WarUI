import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F12',
  'Immediate synchronous initial paint across variants, handles & sizes',
  'Renders the configured `width`, `height`, `variant`, `density`, and `handles` synchronously on initial mount/upgrade with zero blank or unstyled flash.',
  {
    setup: async (demo) => {
      const { log, button, make } = demo;
      for (const v of ['bordered', 'card', 'ghost'] as const)
        for (const h of ['e', 'se', 'all'])
          button(`${v} ${h}`, () => {
            const b = make({
              width: '200',
              height: '80',
              variant: v,
              handles: h,
            });
            log(`${v}/${h} painted at ${size(b)} at once`);
          });
    },
    code: "for (const v of ['bordered', 'card', 'ghost'] as const) for (const h of ['e', 'se', 'all']) button(`${v} ${h}`, () => { const b = make({ width: '200', height: '80', variant: v, handles: h }); log(`${v}/${h} painted at ${size(b)} at once`); });",
  },
);
