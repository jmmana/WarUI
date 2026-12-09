import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F12',
  'Testing utilities per framework',
  'warDropdownButtonDriver drives the control from a test in any framework.',
  {
    setup: async ({ d, log, button }) => {
      const { warDropdownButtonDriver } = await import('@warlockcode/warui');
      const driver = warDropdownButtonDriver(d);
      button('Run the test steps', async () => {
        await driver.open();
        log(driver.labels());
        await driver.choose('open');
        log('chose open');
      });
    },
    code: "const { warDropdownButtonDriver } = await import('@warlockcode/warui');\nconst driver = warDropdownButtonDriver(d);\nbutton('Run the test steps', async () => {\n  await driver.open();\n  log(driver.labels());\n  await driver.choose('open');\n  log('chose open');\n});",
  },
);
