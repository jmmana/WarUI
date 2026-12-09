import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F07',
  'Error boundaries and recovery',
  'A failing adapter keeps the input and reports; an error state offers retry.',
  {
    setup: ({ s, button }) => {
      button('Broken adapter', () => {
        s.replaceChildren();
        s.adapter = () => {
          throw new Error('bad rows');
        };
        s.panes = [
          { title: 'One', text: 'First pane' },
          { title: 'Two', text: 'Second pane' },
        ];
      });
      button('Error state', () => {
        s.error = 'Could not load the panes';
      });
      button('Retry', () => {
        s.retry();
      });
    },
    code: "button('Broken adapter', () => { s.replaceChildren(); s.adapter = () => { throw new Error('bad rows'); }; s.panes = [{ title: 'One', text: 'First pane' }, { title: 'Two', text: 'Second pane' }]; });\nbutton('Error state', () => { s.error = 'Could not load the panes'; });\nbutton('Retry', () => { s.retry(); });",
  },
);
