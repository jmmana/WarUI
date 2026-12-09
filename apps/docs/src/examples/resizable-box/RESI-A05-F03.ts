import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F03',
  'Visible `:focus-visible` focus rings on resize handles and reset controls',
  'Renders a high-contrast `:focus-visible` indicator on every resize handle and optional reset control when navigated by keyboard, while avoiding stuck outlines after mouse pointer drags.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Focus a handle', async () => {
        await s.updateComplete;
        const h = s.shadowRoot!.querySelector<HTMLElement>('.handle.se')!;
        h.focus();
        log(
          `focused handle ${h.matches(':focus')}; ring token ${getComputedStyle(s).getPropertyValue('--war-resi-focus-ring').trim() || 'from theme'}`,
        );
      });
      button('Change the ring token', () => {
        s.style.setProperty('--war-resi-focus-ring', 'orange');
      });
    },
    code: "button('Focus a handle', async () => { await s.updateComplete; const h = s.shadowRoot!.querySelector<HTMLElement>('.handle.se')!; h.focus(); log(`focused handle ${h.matches(':focus')}; ring token ${getComputedStyle(s).getPropertyValue('--war-resi-focus-ring').trim() || 'from theme'}`); });\nbutton('Change the ring token', () => { s.style.setProperty('--war-resi-focus-ring', 'orange'); });",
  },
);
