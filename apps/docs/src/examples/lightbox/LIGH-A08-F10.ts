import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F10',
  'Custom templates and slots',
  'Your content fills the empty and tooltip slots.',
  {
    setup: ({ s, el }) => {
      s.items = [];
      s.append(
        el('em', 'Upload a photo to begin.', { slot: 'empty' }),
        el('strong', 'Custom hint', { slot: 'tooltip' }),
      );
    },
    code: "s.items = [];\ns.append(el('em', 'Upload a photo to begin.', { slot: 'empty' }), el('strong', 'Custom hint', { slot: 'tooltip' }));",
  },
);
