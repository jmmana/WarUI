import { picture, warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F08',
  '360-degree panoramas',
  'Drag or use the arrow keys to turn the panorama; plus and minus zoom.',
  {
    setup: ({ s }) => {
      s.items = [
        {
          type: 'panorama',
          title: 'Valley',
          alt: 'Panorama of a valley',
          src: picture('360', 200),
        },
      ];
    },
    code: "s.items = [{ type: 'panorama', title: 'Valley', alt: 'Panorama of a valley', src: '/valley-360.jpg' }];",
  },
);
