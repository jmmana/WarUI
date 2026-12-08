import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F08',
  'Branching tours',
  'A step offers branches by button, and Back returns along the path taken.',
  {
    setup: ({ s, log, button, show }) => {
      s.steps = [
        {
          id: 'ask',
          title: 'What do you do?',
          branches: [
            { label: 'I write', next: 'write' },
            { label: 'I review', next: 'review' },
          ],
        },
        { id: 'write', title: 'Writing tools', next: 'end' },
        { id: 'review', title: 'Review tools', next: 'end' },
        { id: 'end', title: 'Done' },
      ];
      show();
      button('Back', () => s.previous());
      button('Which step?', () => log(s.getState().step));
    },
    code: "s.steps = [\n  { id: 'ask', title: 'What do you do?', branches: [{ label: 'I write', next: 'write' }, { label: 'I review', next: 'review' }] },\n  { id: 'write', title: 'Writing tools', next: 'end' },\n  { id: 'review', title: 'Review tools', next: 'end' },\n  { id: 'end', title: 'Done' },\n];\nshow();\nbutton('Back', () => s.previous());\nbutton('Which step?', () => log(s.getState().step));",
  },
);
