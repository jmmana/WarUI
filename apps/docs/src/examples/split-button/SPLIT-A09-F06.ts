import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F06',
  'Ergonomic test driver (@warui/testing createSplitButtonDriver)',
  'createSplitButtonDriver drives the control from tests.',
  {
    setup: async ({ d, log, button }) => {
      const { createSplitButtonDriver } = await import('@warlockcode/warui');
      const driver = createSplitButtonDriver(d);
      button('Run the steps', async () => {
        await driver.clickPrimary();
        await driver.openMenu();
        log(driver.itemIds());
        await driver.selectItem('template');
      });
    },
    code: "const { createSplitButtonDriver } = await import('@warlockcode/warui');\nconst driver = createSplitButtonDriver(d);\nbutton('Run the steps', async () => { await driver.clickPrimary(); await driver.openMenu(); log(driver.itemIds()); await driver.selectItem('template'); });",
  },
);
