import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F10',
  'Slide templates by type',
  'A template per type draws the slide.',
  {
    setup: ({ s }) => {
      s.templates = {
        image: (item, index) =>
          `Template for image ${index + 1}: ${item.title}`,
        audio: (item) => `Template for audio: ${item.title}`,
      };
    },
    code: 's.templates = { image: (item, index) => `Template for image ${index + 1}: ${item.title}`, audio: (item) => `Template for audio: ${item.title}` };',
  },
);
