import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F01',
  'Wheel, pinch and double-click zoom',
  'Wheel, pinch and double-click zoom the image.',
  {
    setup: ({ s, stage, log, button }) => {
      const stageOf = () => s.shadowRoot!.querySelector('[part=stage]')!;
      button('Wheel up', () => {
        stageOf().dispatchEvent(
          new WheelEvent('wheel', { deltaY: -1, cancelable: true }),
        );
        log(`zoom ${s.zoom}`);
      });
      button('Double-click', () => {
        stageOf().dispatchEvent(new MouseEvent('dblclick'));
        log(`zoom ${s.zoom}`);
      });
      button('Pinch out', () => {
        for (const [id, x] of [
          [1, 100],
          [2, 200],
        ] as const)
          stageOf().dispatchEvent(
            new PointerEvent('pointerdown', { pointerId: id, clientX: x }),
          );
        stageOf().dispatchEvent(
          new PointerEvent('pointermove', { pointerId: 2, clientX: 320 }),
        );
        for (const id of [1, 2])
          stageOf().dispatchEvent(
            new PointerEvent('pointerup', { pointerId: id }),
          );
        log(`zoom ${s.zoom.toFixed(1)}`);
      });
    },
    code: "const stageOf = () => s.shadowRoot!.querySelector('[part=stage]')!;\nbutton('Wheel up', () => { stageOf().dispatchEvent(new WheelEvent('wheel', { deltaY: -1, cancelable: true })); log(`zoom ${s.zoom}`); });\nbutton('Double-click', () => { stageOf().dispatchEvent(new MouseEvent('dblclick')); log(`zoom ${s.zoom}`); });\nbutton('Pinch out', () => { for (const [id, x] of [[1, 100], [2, 200]] as const) stageOf().dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, clientX: x })); stageOf().dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, clientX: 320 })); for (const id of [1, 2]) stageOf().dispatchEvent(new PointerEvent('pointerup', { pointerId: id })); log(`zoom ${s.zoom.toFixed(1)}`); });",
  },
);
