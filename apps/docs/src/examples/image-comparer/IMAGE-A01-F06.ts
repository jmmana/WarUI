import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F06',
  'Spotlight and lens mode',
  'A round lens shows the first image where you point.',
  {
    attributes: [['mode', 'lens']],
    setup: ({ s, stage, button }) => {
      const pointer = (
        type: string,
        x: number,
        y = 0.5,
        on = '[part=stage]',
      ) => {
        const area = s.shadowRoot!.querySelector('[part=stage]')!;
        const box = area.getBoundingClientRect();
        s.shadowRoot!.querySelector(on)!.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 1,
            clientX: box.left + (box.width || 400) * x,
            clientY: box.top + (box.height || 250) * y,
            bubbles: true,
            composed: true,
          }),
        );
      };
      button('Look at the sun', () => pointer('pointermove', 0.78, 0.22));
      button('Bigger lens', () => {
        s.lensSize = 160;
      });
    },
    code: "const pointer = (type: string, x: number, y = 0.5, on = '[part=stage]') => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); s.shadowRoot!.querySelector(on)!.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: box.left + (box.width || 400) * x, clientY: box.top + (box.height || 250) * y, bubbles: true, composed: true })); };\nbutton('Look at the sun', () => pointer('pointermove', 0.78, 0.22));\nbutton('Bigger lens', () => { s.lensSize = 160; });",
  },
);
