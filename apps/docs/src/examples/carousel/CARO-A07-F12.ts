import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F12',
  'Dev-mode accessibility diagnostics (missing alt, missing aria-label, auto-play warnings)',
  'debug reports missing alt text, a missing name and fast autoplay; audit() returns the same list.',
  {
    attributes: [['debug', true]],
    setup: ({ s, log, button }) => {
      button('Break things', () => {
        s.removeAttribute('label');
        s.label = '';
        s.querySelector('img')!.removeAttribute('alt');
        s.autoplayDelay = 2000;
        s.autoplay = true;
        log('removed the label and one alt');
      });
      button('audit()', () => {
        for (const issue of s.audit()) log(issue.message);
      });
    },
    code: "button('Break things', () => { s.removeAttribute('label'); s.label = ''; s.querySelector('img')!.removeAttribute('alt'); s.autoplayDelay = 2000; s.autoplay = true; log('removed the label and one alt'); });\nbutton('audit()', () => { for (const issue of s.audit()) log(issue.message); });",
  },
);
