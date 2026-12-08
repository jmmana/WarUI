import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F12',
  'Testing utilities per framework',
  'DOM test helpers set data and type like a user, in any framework.',
  {
    attributes: [['label', 'Under test']],
    setup: async ({ g, log, button }) => {
      const { warInputGroupTestUtils } = await import('@warlockcode/warui');
      button('setData', async () =>
        log(await warInputGroupTestUtils.setData(g, { value: 'fixture' })),
      );
      button('interact', async () =>
        log(await warInputGroupTestUtils.interact(g, 'value', 'typed')),
      );
    },
    code: "const { warInputGroupTestUtils } = await import('@warlockcode/warui');\nbutton('setData', async () => log(await warInputGroupTestUtils.setData(g, { value: 'fixture' })));\nbutton('interact', async () => log(await warInputGroupTestUtils.interact(g, 'value', 'typed')));",
  },
);
