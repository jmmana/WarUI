import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F06',
  'Item-level semantics',
  'Each step has its own name and position, marked as current in the step list.',
  {
    setup: ({ s, log, button, show }) => {
      s.progress = 'dots';
      s.jumpable = 'all';
      show();
      button('Read items', () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.dot')]
            .map(
              (dot) =>
                `${dot.getAttribute('aria-label')} (${dot.getAttribute('aria-current')})`,
            )
            .join(', '),
        ),
      );
    },
    code: "s.progress = 'dots';\ns.jumpable = 'all';\nshow();\nbutton('Read items', () => log([...s.shadowRoot!.querySelectorAll('.dot')].map((dot) => `${dot.getAttribute('aria-label')} (${dot.getAttribute('aria-current')})`).join(', ')));",
  },
);
