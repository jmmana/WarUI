import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState, sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f15-name', 'Name', 'name', 'value="Ana"')}
<button type="submit">Send report</button>`;

const example: Example = {
  featureId: 'FORM-A12-F15',
  title: 'Submission timeout',
  description:
    'A handler that takes longer than `submitTimeout` ms ends in `error` with the kind `timeout`: `context.signal` is aborted, `onSubmitError` gets a `SubmitTimeoutError` and the summary says so. 0 sets no limit.',
  expectedBehavior:
    'Send with a latency above the timeout: after the timeout the status is `error` and the kind `timeout`. Below it, the send succeeds.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'timeout',
      label: 'submitTimeout (ms, 0 = off)',
      type: 'number',
      default: 1000,
    },
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 2000 },
  ],
  sources: demoSources(
    fields,
    'form.submitTimeout = 8000;\nform.onSubmit = (values, { signal }) => save(values, { signal });',
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        submitTimeout: Number(values['timeout'] ?? 1000),
        onSubmit: () => sleep(Number(values['latency'] ?? 2000)),
      },
      panel: getSubmitState,
    });
  },
};

export default example;
