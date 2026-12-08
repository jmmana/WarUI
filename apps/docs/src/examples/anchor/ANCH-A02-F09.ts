import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F09',
  'Progress within the section',
  'The active link fills as you read its section.',
  {
    setup: ({ d }) => {
      d.sectionProgress = true;
    },
    code: 'd.sectionProgress = true;',
  },
);
