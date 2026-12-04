import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F06',
  'Completion and success state',
  'Completion changes the bar style, shows an optional message and emits one completion event.',
  [
    { name: 'value', label: 'Value', type: 'number', default: 100, min: 0, max: 100 },
    { name: 'auto-reset', label: 'Reset after completion', type: 'checkbox', default: false },
  ],
  [['max', '100'], ['completion-message', 'Upload complete']],
  {
    attributes: (values) => [['value', String(values.value ?? 100)]],
    props: (values) => ({ autoReset: Boolean(values['auto-reset']) }),
  },
);
