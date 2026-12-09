import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F10',
  'Gesture handling on touch',
  'A swipe changes a fitted image; a drag pans a zoomed one.',
  {
    setup: ({ s, stage, log, button }) => {
      const swipe = (from: number, to: number) => {
        const area = s.shadowRoot!.querySelector('[part=stage]')!;
        area.dispatchEvent(
          new PointerEvent('pointerdown', { pointerId: 1, clientX: from }),
        );
        area.dispatchEvent(
          new PointerEvent('pointermove', { pointerId: 1, clientX: to }),
        );
        area.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
      };
      button('Swipe left', () => {
        swipe(300, 100);
        log(`image ${s.index + 1}`);
      });
      button('Zoom, then drag', () => {
        s.setView({ zoom: 2 });
        swipe(100, 160);
        log(`x ${s.getView().x}`);
      });
    },
    code: "const swipe = (from: number, to: number) => { const area = s.shadowRoot!.querySelector('[part=stage]')!; area.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: from })); area.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: to })); area.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 })); };\nbutton('Swipe left', () => { swipe(300, 100); log(`image ${s.index + 1}`); });\nbutton('Zoom, then drag', () => { s.setView({ zoom: 2 }); swipe(100, 160); log(`x ${s.getView().x}`); });",
  },
);
