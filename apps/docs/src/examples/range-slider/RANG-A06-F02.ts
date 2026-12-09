import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F02',
  'Server-driven bounds',
  'loadBounds fetches the limits once and caches them by bounds-key.',
  {
    attributes: [
      ['label', 'Server bounds'],
      ['bounds-key', 'demo-bounds'],
    ],
    setup: ({ s, button, make }) => {
      s.loadBounds = () =>
        new Promise((done) =>
          setTimeout(() => done({ min: 100, max: 900 }), 500),
        );
      button('Second slider, same key', () => {
        const other = make({ label: 'Cached', 'bounds-key': 'demo-bounds' });
        other.loadBounds = () => Promise.resolve({ min: 0, max: 1 });
      });
    },
    code: "s.loadBounds = () => new Promise((done) => setTimeout(() => done({ min: 100, max: 900 }), 500));\nbutton('Second slider, same key', () => { const other = make({ label: 'Cached', 'bounds-key': 'demo-bounds' }); other.loadBounds = () => Promise.resolve({ min: 0, max: 1 }); });",
  },
);
