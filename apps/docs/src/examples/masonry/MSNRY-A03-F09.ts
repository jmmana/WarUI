import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F09',
  'Print and export layout mode',
  'printColumns sets the column count while printing, and printTokens swap tokens for paper.',
  {
    attributes: [['print-columns', '2']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`screen columns ${s.columnCount}, print columns ${s.printColumns}`);
      button('Simulate print', () => {
        window.dispatchEvent(new Event('beforeprint'));
        log(`columns ${s.columnCount}`);
      });
      button('End print', () => {
        window.dispatchEvent(new Event('afterprint'));
        log(`columns ${s.columnCount}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`screen columns ${s.columnCount}, print columns ${s.printColumns}`);\nbutton('Simulate print', () => { window.dispatchEvent(new Event('beforeprint')); log(`columns ${s.columnCount}`); });\nbutton('End print', () => { window.dispatchEvent(new Event('afterprint')); log(`columns ${s.columnCount}`); });",
  },
);
