import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F12',
  'Programmatic comparison control',
  'Code sets position, mode and view.',
  {
    setup: ({ s, log, button }) => {
      button('setPosition(80)', () => s.setPosition(80));
      button('Side by side', () => {
        s.mode = 'side';
      });
      button('Zoom', () => s.setView({ zoom: 2 }));
      button('getState()', () => log(JSON.stringify(s.getState())));
    },
    code: "button('setPosition(80)', () => s.setPosition(80));\nbutton('Side by side', () => { s.mode = 'side'; });\nbutton('Zoom', () => s.setView({ zoom: 2 }));\nbutton('getState()', () => log(JSON.stringify(s.getState())));",
  },
);
