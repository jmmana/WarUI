import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F10',
  'Remember progress',
  'With a persist key the current step survives a reload, and reset() forgets it.',
  {
    setup: ({ s, log, button, make, show }) => {
      s.persistKey = 'tour-a03-f10';
      show();
      button('Next', () => s.next());
      button('Simulate reload', () => {
        s.remove();
        const again = make({ 'persist-key': 'tour-a03-f10' });
        again.start('', 'auto');
        log(`resumed at step ${again.getState().index + 1}`);
      });
      button('Forget', () => {
        s.reset();
        log('forgotten');
      });
    },
    code: "s.persistKey = 'tour-a03-f10';\nshow();\nbutton('Next', () => s.next());\nbutton('Simulate reload', () => { s.remove(); const again = make({ 'persist-key': 'tour-a03-f10' }); again.start('', 'auto'); log(`resumed at step ${again.getState().index + 1}`); });\nbutton('Forget', () => { s.reset(); log('forgotten'); });",
  },
);
