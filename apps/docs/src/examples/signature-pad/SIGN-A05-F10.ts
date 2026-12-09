import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F10',
  'Analytics-free usage hooks',
  'The host measures signing steps from events; the pad sends nothing.',
  {
    setup: ({ s, log, button }) => {
      const steps: string[] = [];
      for (const type of ['war-begin', 'war-end', 'war-clear', 'war-accept'])
        s.addEventListener(type, () => steps.push(type.slice(4)));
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
      button('Draw', () => draw());
      button('Steps', () => log(steps.join(' > ') || 'none'));
    },
    code: "const steps: string[] = [];\nfor (const type of ['war-begin', 'war-end', 'war-clear', 'war-accept']) s.addEventListener(type, () => steps.push(type.slice(4)));\nconst draw = (type = 'pen', pressure = 0.5, to = 400) => {\n  const area = s.shadowRoot!.querySelector('svg')!;\n  const box = area.getBoundingClientRect();\n  const at = (name: string, x: number, y: number) => area.dispatchEvent(new PointerEvent(name, { pointerId: 1, pointerType: type, pressure, clientX: box.left + x, clientY: box.top + y, bubbles: true }));\n  at('pointerdown', 40, 80);\n  for (let x = 60; x <= to; x += 20) at('pointermove', x, 80 + Math.sin(x / 30) * 30);\n  at('pointerup', to, 80);\n};\nbutton('Draw', () => draw());\nbutton('Steps', () => log(steps.join(' > ') || 'none'));",
  },
);
