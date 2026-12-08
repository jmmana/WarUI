import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F04',
  'Thumbnail strip',
  'A thumbnail strip selects slides from below or either side.',
  {
    attributes: [
      ['mode', 'dock'],
      ['thumbnails', true],
    ],
    setup: ({ s, button }) => {
      for (const position of ['bottom', 'start', 'end'] as const)
        button(position, () => {
          s.thumbPosition = position;
          s.open();
        });
    },
    code: "for (const position of ['bottom', 'start', 'end'] as const) button(position, () => { s.thumbPosition = position; s.open(); });",
  },
);
