import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A09-F08',
  'Locale switching at run time',
  'Texts, direction and formats change while the query stays.',
  {
    attributes: [
      ['lang', 'en'],
      ['value', 'report'],
      ['submit-button', true],
      ['result-count', '1234'],
    ],
    actions: [
      [
        'English',
        (box) => {
          box.lang = 'en';
          box.dir = 'ltr';
        },
      ],
      [
        'Español',
        (box) => {
          box.lang = 'es';
          box.dir = 'ltr';
        },
      ],
      [
        'Right to left',
        (box) => {
          box.lang = 'ar';
          box.dir = 'rtl';
        },
      ],
    ],
    readout: (box) => {
      const last = box.eventLog
        .filter((entry) => entry.type === 'war-localechange')
        .pop();
      return last ? JSON.stringify(last.detail) : 'No change yet.';
    },
  },
);
