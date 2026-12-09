import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F09',
  'Escape key cancellation during active resize drag',
  'Cancels an active pointer or keyboard resize drag when `Escape` is pressed, restoring the dimension from before the drag started and emitting `war-resize-cancel` / `war-resize-end` cleanly.',
  {
    setup: async (demo) => {
      const { s, log, button, el, doc } = demo;
      s.addEventListener('war-resize-cancel', (e) =>
        log(
          'war-resize-cancel ' +
            JSON.stringify((e as CustomEvent<object>).detail).slice(0, 60),
        ),
      );
      button('Drag, then press Escape', async () => {
        await s.updateComplete;
        const el = s.shadowRoot!.querySelector('.handle.se')!;
        const at = (x: number, y: number) => ({
          pointerId: 9,
          button: 0,
          clientX: x,
          clientY: y,
          bubbles: true,
          composed: true,
        });
        const before = size(s);
        el.dispatchEvent(new PointerEvent('pointerdown', at(0, 0)));
        el.dispatchEvent(new PointerEvent('pointermove', at(90, 60)));
        log('during: ' + size(s));
        doc.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Escape',
            bubbles: true,
            cancelable: true,
          }),
        );
        await s.updateComplete;
        log(`after Escape: ${size(s)} (was ${before})`);
      });
    },
    code: "s.addEventListener('war-resize-cancel', (e) => log('war-resize-cancel ' + JSON.stringify((e as CustomEvent<object>).detail).slice(0, 60)));\nbutton('Drag, then press Escape', async () => {\n  await s.updateComplete;\n  const el = s.shadowRoot!.querySelector('.handle.se')!;\n  const at = (x: number, y: number) => ({ pointerId: 9, button: 0, clientX: x, clientY: y, bubbles: true, composed: true });\n  const before = size(s);\n  el.dispatchEvent(new PointerEvent('pointerdown', at(0, 0)));\n  el.dispatchEvent(new PointerEvent('pointermove', at(90, 60)));\n  log('during: ' + size(s));\n  doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));\n  await s.updateComplete;\n  log(`after Escape: ${size(s)} (was ${before})`);\n});",
  },
);
