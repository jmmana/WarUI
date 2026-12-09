import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F06',
  'Ergonomic test driver (@warui/testing createSpeedDialDriver)',
  'createSpeedDialDriver drives the dial through its public surface.',
  {
    setup: async ({ d, log, button }) => {
      const { createSpeedDialDriver } = await import('@warlockcode/warui');
      const driver = createSpeedDialDriver(d);
      button('Run the test steps', async () => {
        await driver.open();
        log(driver.actionIds());
        log(`chose copy: ${await driver.choose('copy')}`);
      });
    },
    code: "const { createSpeedDialDriver } = await import('@warlockcode/warui');\nconst driver = createSpeedDialDriver(d);\nbutton('Run the test steps', async () => {\n  await driver.open();\n  log(driver.actionIds());\n  log(`chose copy: ${await driver.choose('copy')}`);\n});",
  },
);
