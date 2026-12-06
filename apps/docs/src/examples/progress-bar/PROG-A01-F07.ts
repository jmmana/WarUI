import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F07',
  'Error and failed state',
  'A failed task keeps its last value, shows a distinct text-and-icon state and offers a keyboard-operable retry.',
  [
    {
      name: 'status',
      label: 'State',
      type: 'select',
      default: 'error',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'error', label: 'Error' },
      ],
    },
  ],
  [['value', '42'], ['error-message', 'Upload failed']],
  {
    attributes: (values) => [['status', String(values.status ?? 'error')]],
    props: () => ({ retry: () => undefined }),
  },
);
