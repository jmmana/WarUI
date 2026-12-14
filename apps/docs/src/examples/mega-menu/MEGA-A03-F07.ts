import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F07',
  'Focus visible and focus within',
  'Shows clear focus on items and links and a state for the open branch, using tokens, with forced colours support, never relying on hover alone. Focus styles are consistent.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Focus a trigger', async () => {
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement
        ).focus();
        log(
          `focus-within host: ${s.matches(':focus-within')}, outline: ${getComputedStyle(s.shadowRoot!.querySelector('[data-id=products]')!).outlineStyle}`,
        );
      });
      button('Blur', () => {
        (s.shadowRoot!.activeElement as HTMLElement | null)?.blur();
        log('focus-within host: ' + s.matches(':focus-within'));
      });
    },
    code: "button('Focus a trigger', async () => { await s.updateComplete; (s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement).focus(); log(`focus-within host: ${s.matches(':focus-within')}, outline: ${getComputedStyle(s.shadowRoot!.querySelector('[data-id=products]')!).outlineStyle}`); });\nbutton('Blur', () => { (s.shadowRoot!.activeElement as HTMLElement | null)?.blur(); log('focus-within host: ' + s.matches(':focus-within')); });",
  },
);
