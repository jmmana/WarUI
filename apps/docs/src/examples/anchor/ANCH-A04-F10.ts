import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F10',
  'Testing and debugging helpers',
  'A driver and diagnostics help tests and debugging.',
  {
    setup: async ({ d, log, button }) => {
      const { warAnchorDriver } = await import('@warlockcode/warui');
      const driver = warAnchorDriver(d);
      button('Run the driver', async () => {
        await driver.choose('usage');
        log(driver.labels());
        log(`active: ${driver.active()}`);
      });
      button('diagnostics()', () => log(d.diagnostics()));
    },
    code: "const { warAnchorDriver } = await import('@warlockcode/warui');\nconst driver = warAnchorDriver(d);\nbutton('Run the driver', async () => { await driver.choose('usage'); log(driver.labels()); log(`active: ${driver.active()}`); });\nbutton('diagnostics()', () => log(d.diagnostics()));",
  },
);
