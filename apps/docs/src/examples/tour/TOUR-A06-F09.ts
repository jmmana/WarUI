import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F09',
  'Footers and secondary links',
  'The footer holds a link, a checkbox, a note and slotted content.',
  {
    setup: ({ s, el, show }) => {
      s.dontShowAgain = true;
      s.steps = [
        {
          title: 'With a footer',
          link: { href: 'https://example.com/help', label: 'Learn more' },
          footer: 'About 1 minute',
        },
      ];
      s.append(el('small', 'Slotted footer', { slot: 'footer' }));
      show();
    },
    code: "s.dontShowAgain = true;\ns.steps = [{ title: 'With a footer', link: { href: 'https://example.com/help', label: 'Learn more' }, footer: 'About 1 minute' }];\ns.append(el('small', 'Slotted footer', { slot: 'footer' }));\nshow();",
  },
);
