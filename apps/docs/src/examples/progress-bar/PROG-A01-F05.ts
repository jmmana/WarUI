import { progressBarExample } from '../../lib/progress-bar-example.js';

const steps = [
  { label: 'Account', width: 1 },
  { label: 'Details', width: 2 },
  { label: 'Review', width: 1 },
  { label: 'Finish', width: 1 },
];

export default progressBarExample(
  'PROG-A01-F05',
  'Step-based progress',
  'The track divides into weighted steps with labels and an accessible current step and total.',
  [
    { name: 'current-step', label: 'Current step', type: 'number', default: 2, min: 0, max: 4 },
  ],
  [],
  {
    attributes: (values) => [
      ['current-step', String(values['current-step'] ?? 2)],
    ],
    props: () => ({ steps }),
  },
);
