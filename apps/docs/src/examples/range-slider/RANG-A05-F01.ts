import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F01',
  'Native form participation',
  'The two ends post under name-min and name-max.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,80'],
      ['name-min', 'from'],
      ['name-max', 'to'],
    ],
    setup: ({ s, stage, doc, log, el }) => {
      const form = doc.createElement('form');
      stage.append(form);
      form.append(s, el('button', 'Submit', { type: 'submit' }));
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(Object.fromEntries(new FormData(form)));
      });
    },
    code: "const form = doc.createElement('form');\nstage.append(form);\nform.append(s, el('button', 'Submit', { type: 'submit' }));\nform.addEventListener('submit', (event) => { event.preventDefault(); log(Object.fromEntries(new FormData(form))); });",
  },
);
