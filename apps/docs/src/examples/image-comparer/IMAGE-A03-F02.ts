import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F02',
  'Drag behaviour',
  'Drag anywhere, only by the handle, or follow the pointer.',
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
      button('anywhere', () => {
        s.dragMode = 'anywhere';
      });
      button('handle', () => {
        s.dragMode = 'handle';
      });
      button('hover', () => {
        s.dragMode = 'hover';
      });
      button('Press on the picture at 20%', () => {
        pointer('pointerdown', 0.2);
        pointer('pointerup', 0.2);
        log(`position ${s.position}`);
      });
    },
    code: "const pointer = (type: string, x: number, y = 0.5, on = '[part=stage]') => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); s.shadowRoot!.querySelector(on)!.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: box.left + (box.width || 400) * x, clientY: box.top + (box.height || 250) * y, bubbles: true, composed: true })); };\nbutton('anywhere', () => { s.dragMode = 'anywhere'; });\nbutton('handle', () => { s.dragMode = 'handle'; });\nbutton('hover', () => { s.dragMode = 'hover'; });\nbutton('Press on the picture at 20%', () => { pointer('pointerdown', 0.2); pointer('pointerup', 0.2); log(`position ${s.position}`); });",
  },
);
