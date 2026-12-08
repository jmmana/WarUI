import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F02',
  'Automatic task completion',
  'complete(id) marks a task from a host event and the state is saved.',
  {
    setup: ({ s, log, button }) => {
      s.persistKey = 'tour-a05-f02';
      s.reset();
      s.celebrate = true;
      s.checklist = [
        { id: 'upload', label: 'Upload a file' },
        { id: 'share', label: 'Share it' },
      ];
      button('File uploaded', () => log(`new: ${s.complete('upload')}`));
      button('File shared', () => log(`new: ${s.complete('share')}`));
    },
    code: "s.persistKey = 'tour-a05-f02';\ns.reset();\ns.celebrate = true;\ns.checklist = [{ id: 'upload', label: 'Upload a file' }, { id: 'share', label: 'Share it' }];\nbutton('File uploaded', () => log(`new: ${s.complete('upload')}`));\nbutton('File shared', () => log(`new: ${s.complete('share')}`));",
  },
);
