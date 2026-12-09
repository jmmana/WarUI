import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F10',
  'Preventing accidental text selection or iframe/overlay interference during drag',
  'Prevents accidental browser text selection while dragging a resize handle so dragging across text or panels resizes cleanly without highlighting stray words.',
  {
    setup: async (demo) => {
      const { s, log, button, el, doc } = demo;
      button('Start a drag and try to select text', async () => {
        await s.updateComplete;
        const el = s.shadowRoot!.querySelector('.handle.se')!;
        const at = { pointerId: 8, button: 0, bubbles: true, composed: true };
        el.dispatchEvent(new PointerEvent('pointerdown', at));
        const event = new Event('selectstart', { cancelable: true });
        doc.dispatchEvent(event);
        log('selectstart prevented during the drag: ' + event.defaultPrevented);
        el.dispatchEvent(new PointerEvent('pointerup', at));
        const after = new Event('selectstart', { cancelable: true });
        doc.dispatchEvent(after);
        log('after the drag: ' + after.defaultPrevented);
      });
    },
    code: "button('Start a drag and try to select text', async () => {\n  await s.updateComplete;\n  const el = s.shadowRoot!.querySelector('.handle.se')!;\n  const at = { pointerId: 8, button: 0, bubbles: true, composed: true };\n  el.dispatchEvent(new PointerEvent('pointerdown', at));\n  const event = new Event('selectstart', { cancelable: true });\n  doc.dispatchEvent(event);\n  log('selectstart prevented during the drag: ' + event.defaultPrevented);\n  el.dispatchEvent(new PointerEvent('pointerup', at));\n  const after = new Event('selectstart', { cancelable: true });\n  doc.dispatchEvent(after);\n  log('after the drag: ' + after.defaultPrevented);\n});",
  },
);
