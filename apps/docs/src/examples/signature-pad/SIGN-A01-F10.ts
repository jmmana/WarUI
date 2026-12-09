import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F10',
  'Dots and single-tap marks',
  'A single tap leaves a dot; no-dots ignores taps.',
  {
    setup: async ({ s, log, button }) => {
      const tap = () => {
        const area = s.shadowRoot!.querySelector('svg')!;
        const box = area.getBoundingClientRect();
        for (const name of ['pointerdown', 'pointerup'])
          area.dispatchEvent(
            new PointerEvent(name, {
              pointerId: 1,
              clientX: box.left + 60,
              clientY: box.top + 40,
            }),
          );
      };
      button('Tap', tap);
      button('Ignore taps', () => {
        s.noDots = true;
      });
      button('Count strokes', async () => {
        await s.updateComplete;
        log(`${s.getState().strokes} strokes`);
      });
    },
    code: "const tap = () => { const area = s.shadowRoot!.querySelector('svg')!; const box = area.getBoundingClientRect(); for (const name of ['pointerdown', 'pointerup']) area.dispatchEvent(new PointerEvent(name, { pointerId: 1, clientX: box.left + 60, clientY: box.top + 40 })); };\nbutton('Tap', tap);\nbutton('Ignore taps', () => { s.noDots = true; });\nbutton('Count strokes', async () => { await s.updateComplete; log(`${s.getState().strokes} strokes`); });",
  },
);
