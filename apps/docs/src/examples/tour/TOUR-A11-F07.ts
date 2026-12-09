import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F07',
  'Error boundaries and recovery',
  'Errors from custom code are contained, reported and retried.',
  {
    setup: ({ s, button, show }) => {
      s.stepTemplate = () => {
        throw new Error('template failed');
      };
      show();
      button('Show error state', () => {
        s.error = 'The data service failed.';
      });
      button('retry()', () => s.retry());
    },
    code: "s.stepTemplate = () => { throw new Error('template failed'); };\nshow();\nbutton('Show error state', () => { s.error = 'The data service failed.'; });\nbutton('retry()', () => s.retry());",
  },
);
