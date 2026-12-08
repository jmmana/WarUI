import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F11',
  'Step validation and warnings',
  'validate() lists unknown targets and duplicate ids while the tour keeps working.',
  {
    setup: ({ s, log, button, show }) => {
      s.steps = [
        { id: 'a', title: 'Fine' },
        { id: 'a', title: 'Duplicate', target: '#missing' },
        { id: 'b', title: '', next: 'zzz' },
      ];
      button('Validate', () => log(s.validate().join('\n')));
      show();
    },
    code: "s.steps = [{ id: 'a', title: 'Fine' }, { id: 'a', title: 'Duplicate', target: '#missing' }, { id: 'b', title: '', next: 'zzz' }];\nbutton('Validate', () => log(s.validate().join('\\n')));\nshow();",
  },
);
