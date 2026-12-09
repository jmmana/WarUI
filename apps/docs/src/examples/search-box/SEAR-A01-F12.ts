import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A01-F12',
  'Programmatic control',
  'Set, submit, clear and focus from code.',
  {
    attributes: [['label', 'Search']],
    actions: [
      ['setQuery("saved search")', (box) => box.setQuery('saved search')],
      ['submit()', (box) => box.submit()],
      ['clear()', (box) => box.clear()],
      ['focus()', (box) => box.focus()],
    ],
    readout: (box) => {
      const last = box.eventLog
        .filter((entry) => entry.type !== 'war-open')
        .pop();
      return last
        ? `${last.type} ${JSON.stringify(last.detail)}`
        : 'No events yet.';
    },
  },
);
