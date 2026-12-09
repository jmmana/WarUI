import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F05',
  'Text labels on the pad',
  'The text tool places a typed label where you tap.',
  {
    attributes: [
      ['annotation', 'Approved 2026-03-01'],
      ['tools', 'pen text undo'],
    ],
    setup: ({ s, button }) => {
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
      button('Place label', () => {
        s.tool = 'text';
        draw();
      });
    },
    code: "const draw = (type = 'pen', pressure = 0.5, to = 400) => {\n  const area = s.shadowRoot!.querySelector('svg')!;\n  const box = area.getBoundingClientRect();\n  const at = (name: string, x: number, y: number) => area.dispatchEvent(new PointerEvent(name, { pointerId: 1, pointerType: type, pressure, clientX: box.left + x, clientY: box.top + y, bubbles: true }));\n  at('pointerdown', 40, 80);\n  for (let x = 60; x <= to; x += 20) at('pointermove', x, 80 + Math.sin(x / 30) * 30);\n  at('pointerup', to, 80);\n};\nbutton('Place label', () => { s.tool = 'text'; draw(); });",
  },
);
