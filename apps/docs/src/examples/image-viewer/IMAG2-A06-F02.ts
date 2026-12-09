import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F02',
  'Pins and hotspots',
  'While annotating, a tap drops a pin; each pin is a named button.',
  {
    attributes: [['annotating', true]],
    setup: ({ s, stage, button }) => {
      button('Drop a pin', () => {
        const area = s.shadowRoot!.querySelector('[part=stage]')!;
        const box = area.getBoundingClientRect();
        area.dispatchEvent(
          new PointerEvent('pointerdown', {
            clientX: box.left + 150,
            clientY: box.top + 100,
          }),
        );
      });
    },
    code: "button('Drop a pin', () => { const area = s.shadowRoot!.querySelector('[part=stage]')!; const box = area.getBoundingClientRect(); area.dispatchEvent(new PointerEvent('pointerdown', { clientX: box.left + 150, clientY: box.top + 100 })); });",
  },
);
