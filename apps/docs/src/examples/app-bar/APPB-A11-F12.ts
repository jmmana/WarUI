import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A11-F12',
  'Headless app-bar controller',
  'createAppBarController partitions items into visible and overflow by width and tracks scroll state, with no markup.',
  {
    setup: ({ log, button }) => {
      const run = async (width: number) => {
        const { createAppBarController } = await import('@warlockcode/warui');
        const controller = createAppBarController({
          itemWidths: [90, 90, 90, 90, 90],
          overflowWidth: 48,
        });
        controller.setContainerWidth(width);
        const { visible, overflow } = controller.getState();
        log(
          `width ${width}: visible ${visible.join()}, overflow ${overflow.join() || 'none'}`,
        );
        controller.setScroll(200);
        log(
          `scrolled: ${controller.getState().isScrolled}, hidden: ${controller.getState().isHidden}`,
        );
      };
      button('Width 640', () => run(640));
      button('Width 320', () => run(320));
    },
    code: 'const controller = createAppBarController({ itemWidths: [90, 90, 90], overflowWidth: 48 });\ncontroller.setContainerWidth(320);\ncontroller.getState().overflow;',
  },
);
