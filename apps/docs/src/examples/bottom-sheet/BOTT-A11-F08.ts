import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F08',
  title: 'Ergonomic test driver (@warui/testing createBottomSheetDriver)',
  expected:
    'The driver opens, steps, swipes and closes through the shadow root and explains failures.',
  props: { snapPoints: 'peek:200px,full:90%' },
  outside: [
    [
      'Run driver script',
      async (s, k) => {
        const { createBottomSheetDriver } = await import('@warlockcode/warui');
        const driver = createBottomSheetDriver(s);
        await driver.open();
        driver.pressHandle('End');
        k.log(driver.describe());
        try {
          driver.expectState('closed');
        } catch (error) {
          k.log(String(error));
        }
        driver.clickClose();
      },
    ],
  ],
});
