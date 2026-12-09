import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F12',
  'Testing utilities per framework',
  'The helpers draw, undo and read state through the public API from a handle of each framework, and each call is logged.',
  {
    setup: async ({ s, log, button }) => {
      const { warSignaturePadTestUtils } = await import('@warlockcode/warui');
      const handles = {
        react: { current: s },
        angular: { nativeElement: s },
        vue: { value: s },
        blazor: { element: s },
        html: s,
      } as const;
      for (const [name, handle] of Object.entries(handles)) {
        const utils = warSignaturePadTestUtils(name as keyof typeof handles);
        button(`${name}: draw`, async () => {
          await utils.interact(handle as never, 'draw');
          log(
            `${name}: interact(draw) -> strokes ${utils.read(handle as never).strokes}`,
          );
        });
      }
      button('undo', async () => {
        await warSignaturePadTestUtils().interact(s, 'undo');
        log('interact(undo)');
      });
    },
    code: "import { warSignaturePadTestUtils } from '@warlockcode/warui';\nconst utils = warSignaturePadTestUtils('react');\nawait utils.interact({ current: element }, 'draw');\nexpect(utils.read({ current: element }).strokes).toBe(1);",
  },
);
