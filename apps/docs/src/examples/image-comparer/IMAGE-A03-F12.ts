import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F12',
  'Divider events and callbacks',
  'Drag start, change and drag end are events.',
  {
    setup: ({ s, stage, log, button }) => {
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
      s.addEventListener('war-drag-start', () => log('war-drag-start'));
      button('Drag', () => {
        pointer('pointerdown', 0.3);
        pointer('pointermove', 0.7);
        pointer('pointerup', 0.7);
      });
    },
    code: "const pointer = (type: string, x: number, y = 0.5, on = '[part=stage]') => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); s.shadowRoot!.querySelector(on)!.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: box.left + (box.width || 400) * x, clientY: box.top + (box.height || 250) * y, bubbles: true, composed: true })); };\ns.addEventListener('war-drag-start', () => log('war-drag-start'));\nbutton('Drag', () => { pointer('pointerdown', 0.3); pointer('pointermove', 0.7); pointer('pointerup', 0.7); });",
  },
);
