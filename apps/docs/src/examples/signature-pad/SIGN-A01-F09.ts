import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F09',
  'Palm rejection and input filtering',
  'pen-only ignores palm and finger contact; short scratches are discarded.',
  {
    attributes: [
      ['pen-only', true],
      ['min-stroke-length', '30'],
    ],
    setup: async ({ s, log, button }) => {
      const draw = (type = 'pen', pressure = 0.5, to = 400) => {
        const area = s.shadowRoot!.querySelector('svg')!;
        const box = area.getBoundingClientRect();
        const at = (name: string, x: number, y: number) =>
          area.dispatchEvent(
            new PointerEvent(name, {
              pointerId: 1,
              pointerType: type,
              pressure,
              clientX: box.left + x,
              clientY: box.top + y,
              bubbles: true,
            }),
          );
        at('pointerdown', 40, 80);
        for (let x = 60; x <= to; x += 20)
          at('pointermove', x, 80 + Math.sin(x / 30) * 30);
        at('pointerup', to, 80);
      };
      button('Touch (palm)', () => draw('touch'));
      button('Pen', () => draw('pen'));
      button('Tiny mark', () => draw('pen', 0.5, 45));
      button('Count strokes', async () => {
        await s.updateComplete;
        log(`${s.getState().strokes} strokes`);
      });
    },
    code: "const draw = (type = 'pen', pressure = 0.5, to = 400) => {\n  const area = s.shadowRoot!.querySelector('svg')!;\n  const box = area.getBoundingClientRect();\n  const at = (name: string, x: number, y: number) => area.dispatchEvent(new PointerEvent(name, { pointerId: 1, pointerType: type, pressure, clientX: box.left + x, clientY: box.top + y, bubbles: true }));\n  at('pointerdown', 40, 80);\n  for (let x = 60; x <= to; x += 20) at('pointermove', x, 80 + Math.sin(x / 30) * 30);\n  at('pointerup', to, 80);\n};\nbutton('Touch (palm)', () => draw('touch'));\nbutton('Pen', () => draw('pen'));\nbutton('Tiny mark', () => draw('pen', 0.5, 45));\nbutton('Count strokes', async () => { await s.updateComplete; log(`${s.getState().strokes} strokes`); });",
  },
);
