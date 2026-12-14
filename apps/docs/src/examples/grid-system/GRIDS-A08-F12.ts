import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A08-F12',
  'Testing utilities',
  'warGridSystemTestUtils sets items, resizes the grid and reads state without touching internal markup.',
  {
    setup: ({ s, log, button }) => {
      button('Run helpers', async () => {
        const { warGridSystemTestUtils } = await import('@warlockcode/warui');
        const utils = warGridSystemTestUtils(s);
        await utils.setItems([
          { id: 'a', text: 'A', span: 6 },
          { id: 'b', text: 'B', span: 6 },
        ]);
        log(`setItems -> ${JSON.stringify(utils.state())}`);
        await utils.setWidth(480);
        log(`setWidth(480) -> ${JSON.stringify(utils.state())}`);
      });
    },
    code: 'const utils = warGridSystemTestUtils(grid);\nawait utils.setItems(items);\nutils.state();',
  },
);
