import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F11',
  'Lazy loading and bundlers',
  'The splitter registers from its own module.',
  {
    setup: ({ log, button }) => {
      button('Import only the splitter', async () => {
        const module =
          await import('@warlockcode/warui/components/splitter/war-splitter');
        log(`exports: ${Object.keys(module).join(', ')}`);
      });
    },
    code: "button('Import only the splitter', async () => { const module = await import('@warlockcode/warui/components/splitter/war-splitter'); log(`exports: ${Object.keys(module).join(', ')}`); });",
  },
);
