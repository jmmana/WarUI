import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F08',
  'Scroll position and state restore',
  'getState and setState restore selection, query, expansion and scroll.',
  {
    attributes: [
      ['label', 'State'],
      ['searchable', true],
      ['value', 'apple'],
      ['visible-rows', '3'],
    ],
    setup: ({ s, log, button }) => {
      let saved = s.getState();
      button('Save', () => {
        saved = s.getState();
        log(saved);
      });
      button('Change things', () => {
        s.value = ['pear'];
        s.search('p');
      });
      button('Restore', () => s.setState(saved));
    },
    code: "let saved = s.getState();\nbutton('Save', () => { saved = s.getState(); log(saved); });\nbutton('Change things', () => { s.value = ['pear']; s.search('p'); });\nbutton('Restore', () => s.setState(saved));",
  },
);
