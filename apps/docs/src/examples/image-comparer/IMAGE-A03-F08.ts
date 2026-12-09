import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F08',
  'Pointer cursor and feedback',
  'The cursor shows the drag direction and the handle grows while dragging.',
  {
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
      button('Hold', () => pointer('pointerdown', 0.4));
      button('Release', () => pointer('pointerup', 0.4));
    },
    code: "const pointer = (type: string, x: number, y = 0.5, on = '[part=stage]') => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); s.shadowRoot!.querySelector(on)!.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: box.left + (box.width || 400) * x, clientY: box.top + (box.height || 250) * y, bubbles: true, composed: true })); };\nbutton('Hold', () => pointer('pointerdown', 0.4));\nbutton('Release', () => pointer('pointerup', 0.4));",
  },
);
