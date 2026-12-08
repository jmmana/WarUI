import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F07',
  'Add and remove thumbs',
  'Click the track to add a stop; Delete on a thumb removes it; undo brings it back.',
  {
    attributes: [
      ['label', 'Stops'],
      ['value', '20,80'],
      ['allow-add', true],
      ['allow-remove', true],
      ['keyboard-alternatives', true],
      ['max-thumbs', '4'],
    ],
    setup: ({ s, log, button }) => {
      button('Add at 50', () => log(`added: ${s.addThumb(50)}`));
      button('Undo', () => s.undo());
    },
    code: "button('Add at 50', () => log(`added: ${s.addThumb(50)}`));\nbutton('Undo', () => s.undo());",
  },
);
