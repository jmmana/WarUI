import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F10',
  'Logical tab order & no focus traps inside slotted content',
  'Ensures resizing a `WarResizableBox` never traps keyboard focus inside slotted child controls or breaks `Tab` / `Shift+Tab` flow before, inside, and after the box.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      s.replaceChildren(
        el('button', 'Before'),
        el('input', '', { 'aria-label': 'Inside the box' }),
      );
      button('Focusable inside and after', async () => {
        await s.updateComplete;
        log(
          `slotted: ${s.querySelectorAll('button,input').length}, handles are buttons: ${s.shadowRoot!.querySelectorAll('button.handle').length}, tabindex ${s.shadowRoot!.querySelector<HTMLElement>('.handle')!.tabIndex}`,
        );
      });
    },
    code: "s.replaceChildren(el('button', 'Before'), el('input', '', { 'aria-label': 'Inside the box' }));\nbutton('Focusable inside and after', async () => { await s.updateComplete; log(`slotted: ${s.querySelectorAll('button,input').length}, handles are buttons: ${s.shadowRoot!.querySelectorAll('button.handle').length}, tabindex ${s.shadowRoot!.querySelector<HTMLElement>('.handle')!.tabIndex}`); });",
  },
);
