import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F03',
  'Magnifier loupe',
  'The lens magnifies when zoomed.',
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
      s.setView({ zoom: 2 });
      button('Look at the middle', () => pointer('pointermove', 0.5, 0.5));
      button('Zoom more', () => s.setView({ zoom: 4 }));
    },
    code: "const pointer = (type: string, x: number, y = 0.5, on = '[part=stage]') => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); s.shadowRoot!.querySelector(on)!.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: box.left + (box.width || 400) * x, clientY: box.top + (box.height || 250) * y, bubbles: true, composed: true })); };\ns.setView({ zoom: 2 });\nbutton('Look at the middle', () => pointer('pointermove', 0.5, 0.5));\nbutton('Zoom more', () => s.setView({ zoom: 4 }));",
  },
);
