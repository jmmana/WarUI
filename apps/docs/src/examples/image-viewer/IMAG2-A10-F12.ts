import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F12',
  'Testing utilities per framework',
  'warImageViewerTestKit sets images, presses tools and reads state through accessible queries.',
  {
    setup: async ({ s, button, log }) => {
      const { warImageViewerTestKit: kit } = await import('@warlockcode/warui');
      await kit.setItems(s, structuredClone(s.items));
      button("kit.press('next')", async () => {
        await kit.press(s, 'next');
        log(kit.read(s));
      });
      button("kit.press('nope')", async () => {
        try {
          await kit.press(s, 'nope');
        } catch (e) {
          log(String(e));
        }
      });
    },
    code: "await warImageViewerTestKit.press(viewer, 'next');\nexpect(warImageViewerTestKit.read(viewer).position).toBe(2);",
  },
);
