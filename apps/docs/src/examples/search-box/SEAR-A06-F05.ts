import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A06-F05',
  'Place and address search',
  'The host geocoder returns structured places; the typed text can be used as it is.',
  {
    attributes: [['label', 'Address (try "main")']],
    setup: (box) => {
      const addresses = [
        {
          label: '1 Main Street, Springfield',
          parts: { street: 'Main Street', number: '1', city: 'Springfield' },
          lat: 39.8,
          lon: -89.6,
        },
        {
          label: '20 Main Road, Leeds',
          parts: { street: 'Main Road', number: '20', city: 'Leeds' },
          lat: 53.8,
          lon: -1.5,
        },
      ];
      box.places = async (query) =>
        addresses.filter((item) =>
          item.label.toLowerCase().includes(query.toLowerCase()),
        );
    },
    readout: (box) => {
      const last = box.eventLog
        .filter(
          (entry) => entry.type === 'war-select' || entry.type === 'war-manual',
        )
        .pop();
      return last
        ? `${last.type} ${JSON.stringify(last.detail)}`
        : 'Choose an address.';
    },
    script:
      'searchBox.places = (query, signal) => fetchFromYourGeocoder(query, signal);',
  },
);
