import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F06',
  'Deep links and history',
  'The address follows the slide and reopens it.',
  {
    attributes: [
      ['mode', 'dock'],
      ['history', true],
      ['hash-format', 'photo-{id}'],
    ],
    setup: ({ s, log, button }) => {
      button('getUrl()', () => log(s.getUrl()));
      button('Next', () => {
        s.next();
        log(s.getUrl());
      });
      button('Open from #photo-forest', () =>
        log(s.openFromUrl('https://example.test/#photo-forest')),
      );
    },
    code: "button('getUrl()', () => log(s.getUrl()));\nbutton('Next', () => { s.next(); log(s.getUrl()); });\nbutton('Open from #photo-forest', () => log(s.openFromUrl('https://example.test/#photo-forest')));",
  },
);
