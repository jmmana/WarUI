import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F05',
  'Many instances on one page',
  'Twenty splitters share one size observer in the base class.',
  {
    setup: async ({ log, button, make }) => {
      const { WarSplitter } = await import('@warlockcode/warui');
      button('Add 20', async () => {
        const many = Array.from({ length: 20 }, () =>
          make({ style: '--war-splitter-height:4rem' }),
        );
        await many.at(-1)!.updateComplete;
        log(WarSplitter.getSharedObserverStats());
      });
    },
    code: "const { WarSplitter } = await import('@warlockcode/warui');\nbutton('Add 20', async () => { const many = Array.from({ length: 20 }, () => make({ style: '--war-splitter-height:4rem' })); await many.at(-1)!.updateComplete; log(WarSplitter.getSharedObserverStats()); });",
  },
);
