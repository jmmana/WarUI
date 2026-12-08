import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F01',
  'Captions and titles',
  'Titles and captions appear below, over the picture or hidden.',
  {
    setup: ({ s, button }) => {
      for (const captionPosition of ['bottom', 'overlay', 'hidden'] as const)
        button(captionPosition, () => {
          s.captionPosition = captionPosition;
          s.open();
        });
    },
    code: "for (const captionPosition of ['bottom', 'overlay', 'hidden'] as const) button(captionPosition, () => { s.captionPosition = captionPosition; s.open(); });",
  },
);
