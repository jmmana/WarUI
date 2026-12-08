import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F07',
  'Maps and locations',
  'A location shows a marker map, loaded from OpenStreetMap only when you ask.',
  {
    setup: ({ s }) => {
      s.items = [
        { title: 'Bogota', alt: 'Plaza de Bolivar', lat: 4.598, lng: -74.0758 },
      ];
    },
    code: "s.items = [{ title: 'Bogota', alt: 'Plaza de Bolivar', lat: 4.598, lng: -74.0758 }];",
  },
);
