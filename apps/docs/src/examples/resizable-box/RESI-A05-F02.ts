import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F02',
  'Accessible labels and dimension values (`aria-label`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`)',
  'Exposes descriptive accessible labels and current dimension bounds on resize handles so screen-reader users know which edge or corner they are operating and what size the container currently has.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Read handle semantics', async () => {
        await s.updateComplete;
        const h = s.shadowRoot!.querySelector('.handle.se')!;
        log(
          `${h.getAttribute('role')} "${h.getAttribute('aria-label')}" now ${h.getAttribute('aria-valuenow')} text "${h.getAttribute('aria-valuetext')}"`,
        );
      });
      button('Set a label', async () => {
        s.label = 'Notes box';
        await s.updateComplete;
        log(
          s
            .shadowRoot!.querySelector('[part=container]')!
            .getAttribute('aria-label')!,
        );
      });
    },
    code: "button('Read handle semantics', async () => { await s.updateComplete; const h = s.shadowRoot!.querySelector('.handle.se')!; log(`${h.getAttribute('role')} \"${h.getAttribute('aria-label')}\" now ${h.getAttribute('aria-valuenow')} text \"${h.getAttribute('aria-valuetext')}\"`); });\nbutton('Set a label', async () => { s.label = 'Notes box'; await s.updateComplete; log(s.shadowRoot!.querySelector('[part=container]')!.getAttribute('aria-label')!); });",
  },
);
