import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F12',
  'Testing utilities per framework',
  'warAnchorDriver sets data and interacts from tests.',
  {
    setup: async ({ d, log, button }) => {
      const { warAnchorDriver } = await import('@warlockcode/warui');
      const driver = warAnchorDriver(d);
      button('setData, choose', async () => {
        await driver.setData([{ id: 'styling', label: 'Styling only' }]);
        await driver.choose('styling');
        log(driver.labels());
        log(driver.active());
      });
    },
    code: "const { warAnchorDriver } = await import('@warlockcode/warui');\nconst driver = warAnchorDriver(d);\nbutton('setData, choose', async () => { await driver.setData([{ id: 'styling', label: 'Styling only' }]); await driver.choose('styling'); log(driver.labels()); log(driver.active()); });",
  },
);
