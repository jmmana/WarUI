import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F09',
  'Before and after slide',
  'A divider reveals the before and after images.',
  {
    setup: ({ s, picture }) => {
      s.items = [
        {
          title: 'Restoration',
          before: picture('Before', 30),
          src: picture('After', 190),
          alt: 'Before and after',
        },
      ];
    },
    code: "s.items = [{ title: 'Restoration', before: picture('Before', 30), src: picture('After', 190), alt: 'Before and after' }];",
  },
);
