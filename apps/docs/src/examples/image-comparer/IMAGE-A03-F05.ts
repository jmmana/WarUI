import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F05',
  'Cue arrows and onboarding hint',
  'A hint explains dragging until the first touch.',
  {
    attributes: [['hint', true]],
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
      button('Touch the picture', () => {
        pointer('pointerdown', 0.5);
        pointer('pointerup', 0.5);
      });
    },
    code: "const pointer = (type: string, x: number, y = 0.5, on = '[part=stage]') => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); s.shadowRoot!.querySelector(on)!.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: box.left + (box.width || 400) * x, clientY: box.top + (box.height || 250) * y, bubbles: true, composed: true })); };\nbutton('Touch the picture', () => { pointer('pointerdown', 0.5); pointer('pointerup', 0.5); });",
  },
);
