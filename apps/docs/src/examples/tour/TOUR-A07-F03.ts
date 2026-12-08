import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F03',
  'Focus management',
  'Focus moves to the card on each step and returns to the opener when the tour ends.',
  {
    setup: ({ s, doc, log, button }) => {
      const opener = button('Open from here', () => s.start());
      button('Where is focus?', () =>
        log(
          s.shadowRoot!.activeElement?.getAttribute('role') ??
            doc.activeElement?.textContent,
        ),
      );
      s.addEventListener('war-tour-end', () =>
        setTimeout(
          () => log(`focus back on opener: ${doc.activeElement === opener}`),
          0,
        ),
      );
    },
    code: "const opener = button('Open from here', () => s.start());\nbutton('Where is focus?', () => log(s.shadowRoot!.activeElement?.getAttribute('role') ?? doc.activeElement?.textContent));\ns.addEventListener('war-tour-end', () => setTimeout(() => log(`focus back on opener: ${doc.activeElement === opener}`), 0));",
  },
);
