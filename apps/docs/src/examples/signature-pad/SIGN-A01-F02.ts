import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F02',
  'Pen pressure and tilt',
  'Pen pressure varies the line width between min-width and max-width.',
  {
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
      s.maxWidth = 10;
      button('Light pen', () => draw('pen', 0.1));
      button('Hard pen', () => draw('pen', 0.9));
    },
    code: "const draw = (type = 'pen', pressure = 0.5, to = 400) => {\n  const area = s.shadowRoot!.querySelector('svg')!;\n  const box = area.getBoundingClientRect();\n  const at = (name: string, x: number, y: number) => area.dispatchEvent(new PointerEvent(name, { pointerId: 1, pointerType: type, pressure, clientX: box.left + x, clientY: box.top + y, bubbles: true }));\n  at('pointerdown', 40, 80);\n  for (let x = 60; x <= to; x += 20) at('pointermove', x, 80 + Math.sin(x / 30) * 30);\n  at('pointerup', to, 80);\n};\ns.maxWidth = 10;\nbutton('Light pen', () => draw('pen', 0.1));\nbutton('Hard pen', () => draw('pen', 0.9));",
  },
);
