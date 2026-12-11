import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F10',
  'Declarative Constraints: Length and Pattern',
  'entryMinLength, entryMaxLength and entryPattern run before custom validators.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.entryMinLength = 2;
      f.entryMaxLength = 6;
      f.entryPattern = '^[a-z]+$';
    },
    actions: [
      [
        'Paste a,ok,toolongname,x1',
        (f) => f.pasteEntries('a,ok,toolongname,x1'),
      ],
    ],
  },
);
