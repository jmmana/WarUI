import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F08',
  'Paused and cancelled states',
  'Pause, resume, cancel and restart preserve the current value and expose the status.',
  [
    {
      name: 'status',
      label: 'State',
      type: 'select',
      default: 'paused',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'paused', label: 'Paused' },
        { value: 'cancelled', label: 'Cancelled' },
      ],
    },
  ],
  [['value', '35']],
  {
    attributes: (values) => [['status', String(values.status ?? 'paused')]],
  },
);
