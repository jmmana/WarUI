import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F01',
  'Keyboard-driven drawing',
  'Arrows move a visible cursor and Space puts the pen down or lifts it.',
  {
    setup: async ({ s, log, button }) => {
      const press = (key: string, times = 1) => {
        for (let i = 0; i < times; i++)
          s.shadowRoot!.querySelector('svg')!.dispatchEvent(
            new KeyboardEvent('keydown', { key }),
          );
      };
      button('Draw by keys', () => {
        press(' ');
        press('ArrowRight', 8);
        press('ArrowDown', 4);
        press(' ');
      });
      button('Count strokes', async () => {
        await s.updateComplete;
        log(`${s.getState().strokes} strokes`);
      });
    },
    code: "const press = (key: string, times = 1) => { for (let i = 0; i < times; i++) s.shadowRoot!.querySelector('svg')!.dispatchEvent(new KeyboardEvent('keydown', { key })); };\nbutton('Draw by keys', () => { press(' '); press('ArrowRight', 8); press('ArrowDown', 4); press(' '); });\nbutton('Count strokes', async () => { await s.updateComplete; log(`${s.getState().strokes} strokes`); });",
  },
);
