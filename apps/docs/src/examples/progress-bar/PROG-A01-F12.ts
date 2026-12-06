import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F12',
  'Programmatic control',
  'Typed methods set, increment, complete, fail and reset progress safely, including before connection.',
  [
    {
      name: 'method',
      label: 'Method',
      type: 'select',
      default: 'increment',
      options: [
        { value: 'increment', label: 'Increment' },
        { value: 'complete', label: 'Complete' },
        { value: 'fail', label: 'Fail' },
        { value: 'reset', label: 'Reset' },
      ],
    },
  ],
  [['value', '25'], ['max', '100']],
  {
    attributes: () => [['value', '25'], ['max', '100']],
    wire: (element, output, values) => {
      const button = element.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = `Run ${String(values.method ?? 'increment')}()`;
      button.addEventListener('click', () => {
        const method = values.method;
        const result =
          method === 'complete'
            ? element.complete()
            : method === 'fail'
              ? element.fail()
              : method === 'reset'
                ? element.reset()
                : element.increment(10);
        void result.then(() => {
          output.textContent = `Method ${String(method)}() finished.`;
        });
      });
      element.after(button);
    },
  },
);
