import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F01',
  'Pointer drawing',
  'Draw with mouse, touch or pen; the pointer is captured while the stroke lasts.',
  {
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
      button('Simulate a mouse stroke', () => draw('mouse'));
      button('Count strokes', async () => {
        await s.updateComplete;
        log(`${s.getState().strokes} strokes`);
      });
    },
    code: "const draw = (type = 'pen', pressure = 0.5, to = 400) => {\n  const area = s.shadowRoot!.querySelector('svg')!;\n  const box = area.getBoundingClientRect();\n  const at = (name: string, x: number, y: number) => area.dispatchEvent(new PointerEvent(name, { pointerId: 1, pointerType: type, pressure, clientX: box.left + x, clientY: box.top + y, bubbles: true }));\n  at('pointerdown', 40, 80);\n  for (let x = 60; x <= to; x += 20) at('pointermove', x, 80 + Math.sin(x / 30) * 30);\n  at('pointerup', to, 80);\n};\nbutton('Simulate a mouse stroke', () => draw('mouse'));\nbutton('Count strokes', async () => { await s.updateComplete; log(`${s.getState().strokes} strokes`); });",
  },
);
