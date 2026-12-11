import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F12',
  'Testing utilities per framework',
  'warImageComparerTestKit sets images, moves the divider through its slider role and reads what a user reads.',
  {
    setup: async ({ s, button, log }) => {
      const { warImageComparerTestKit: kit } =
        await import('@warlockcode/warui');
      button('kit.setPosition(30)', async () => {
        await kit.setPosition(s, 30);
        log(kit.read(s));
      });
      button('kit.setPosition on a mode without divider', async () => {
        const mode = s.mode;
        s.mode = 'side';
        await s.updateComplete;
        try {
          await kit.setPosition(s, 10);
        } catch (e) {
          log(String(e));
        }
        s.mode = mode;
      });
    },
    code: 'await warImageComparerTestKit.setPosition(comparer, 30);\nexpect(warImageComparerTestKit.read(comparer).position).toBe(30);',
  },
);
