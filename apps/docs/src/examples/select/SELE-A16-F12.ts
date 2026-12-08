import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F12',
  'Success state',
  'status="success".',
  {
    attributes: [
      ['status', 'success'],
      ['hint', 'Available today'],
    ],
  },
);
