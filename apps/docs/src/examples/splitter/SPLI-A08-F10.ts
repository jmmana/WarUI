import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F10',
  'Custom templates and slots',
  'Panes drawn from data accept your text, the grip takes a glyph and the empty state has a slot.',
  {
    setup: ({ s, button, el }) => {
      button('Data panes', () => {
        s.replaceChildren();
        s.panes = [
          { title: 'From data', text: 'Rendered from the panes property' },
          { title: 'Second', text: 'No markup needed' },
        ];
      });
      button('Glyph grip', () => {
        s.gripText = '↔';
      });
      button('Empty slot', () => {
        s.panes = [];
        s.replaceChildren(el('p', 'No panels yet', { slot: 'empty' }));
      });
    },
    code: "button('Data panes', () => { s.replaceChildren(); s.panes = [{ title: 'From data', text: 'Rendered from the panes property' }, { title: 'Second', text: 'No markup needed' }]; });\nbutton('Glyph grip', () => { s.gripText = '↔'; });\nbutton('Empty slot', () => { s.panes = []; s.replaceChildren(el('p', 'No panels yet', { slot: 'empty' })); });",
  },
);
