import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F11',
  'Warning state',
  'status="warning" with an explanatory hint.',
  {
    attributes: [
      ['status', 'warning'],
      ['hint', 'Stock is low'],
    ],
  },
);
