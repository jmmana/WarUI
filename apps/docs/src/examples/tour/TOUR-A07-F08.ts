import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F08',
  'Tooltips and hover content',
  'Dot titles are also accessible names, available on focus, not only on hover.',
  {
    setup: ({ s, log, button, show }) => {
      s.progress = 'dots';
      s.jumpable = 'all';
      show();
      button('Focus second dot', () => {
        const dot = s.shadowRoot!.querySelectorAll<HTMLElement>('.dot')[1];
        dot?.focus();
        log(`${dot?.getAttribute('aria-label')} / title ${dot?.title}`);
      });
    },
    code: "s.progress = 'dots';\ns.jumpable = 'all';\nshow();\nbutton('Focus second dot', () => { const dot = s.shadowRoot!.querySelectorAll<HTMLElement>('.dot')[1]; dot?.focus(); log(`${dot?.getAttribute('aria-label')} / title ${dot?.title}`); });",
  },
);
