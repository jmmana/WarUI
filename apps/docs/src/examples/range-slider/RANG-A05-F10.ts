import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F10',
  'Saved and shared ranges',
  'The range is stored and restored from the URL or local storage.',
  {
    attributes: [
      ['label', 'Saved'],
      ['value', '20,80'],
      ['persist-key', 'war-range-demo'],
      ['sync-url', 'range'],
    ],
    setup: ({ s, button, make }) => {
      button('Change and save', () => s.setRange(35, 55));
      button('Recreate from storage', () =>
        make({ label: 'Restored', 'persist-key': 'war-range-demo' }),
      );
    },
    code: "button('Change and save', () => s.setRange(35, 55));\nbutton('Recreate from storage', () => make({ label: 'Restored', 'persist-key': 'war-range-demo' }));",
  },
);
