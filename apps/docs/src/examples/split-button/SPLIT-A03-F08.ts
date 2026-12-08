import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F08',
  'Active/pressed visual feedback & hover elevation consistency',
  'Hover raises and darkens each half; pressing pushes it down.',
  {
    setup: ({ another }) => {
      another({ appearance: 'outline', label: 'Outline feedback' });
    },
    code: "another({ appearance: 'outline', label: 'Outline feedback' });",
  },
);
