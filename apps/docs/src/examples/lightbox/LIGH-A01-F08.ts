import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F08',
  'Multiple lightboxes and stacking',
  'A second viewer opens on top and Escape closes the top one first.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, make }) => {
      const top = make({});
      top.size = 'sm';
      s.actions = [{ id: 'stack', label: 'Open another on top' }];
      s.addEventListener('war-action', () => top.open(2));
    },
    code: "const top = make({});\ntop.size = 'sm';\ns.actions = [{ id: 'stack', label: 'Open another on top' }];\ns.addEventListener('war-action', () => top.open(2));",
  },
);
