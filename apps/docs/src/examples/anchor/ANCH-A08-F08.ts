import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F08',
  'Typed API and events',
  'Items and event details are typed.',
  {
    setup: ({ d, log }) => {
      const item: import('@warlockcode/warui').WarAnchorItem = {
        id: 'usage',
        label: 'Typed entry',
      };
      d.items = [item];
      d.addEventListener('war-navigate', (event) => {
        const detail = (
          event as CustomEvent<
            import('@warlockcode/warui').WarAnchorNavigateDetail
          >
        ).detail;
        log(`${detail.id} ${detail.href}`);
      });
    },
    code: "const item: import('@warlockcode/warui').WarAnchorItem = { id: 'usage', label: 'Typed entry' };\nd.items = [item];\nd.addEventListener('war-navigate', (event) => { const detail = (event as CustomEvent<import('@warlockcode/warui').WarAnchorNavigateDetail>).detail; log(`${detail.id} ${detail.href}`); });",
  },
);
