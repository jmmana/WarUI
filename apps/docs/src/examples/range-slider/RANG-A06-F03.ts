import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F03',
  'Linked sliders and cascades',
  'Changing one slider changes the bounds of the dependent one.',
  {
    attributes: [
      ['label', 'Floors'],
      ['value', '2,6'],
      ['max', '10'],
      ['id', 'rs-parent'],
      ['link', 'rs-child'],
    ],
    setup: ({ s, button, make }) => {
      make({
        id: 'rs-child',
        label: 'Rooms on those floors',
        'end-labels': '',
      });
      s.cascade = (value) => ({
        min: Number(value[0]) * 100,
        max: Number(value[1]) * 100 + 99,
      });
      button('Floors 3 to 5', () => s.setRange(3, 5));
    },
    code: "make({ id: 'rs-child', label: 'Rooms on those floors', 'end-labels': '' });\ns.cascade = (value) => ({ min: Number(value[0]) * 100, max: Number(value[1]) * 100 + 99 });\nbutton('Floors 3 to 5', () => s.setRange(3, 5));",
  },
);
