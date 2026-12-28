import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState } from '../../lib/form-submit-example.js';

const fields = `${field('a12f14-file', 'Report name', 'report', 'value="Sales"')}
<button type="submit">Build report</button>`;

/** A slow request that listens to the signal, as `fetch` does. */
const request = (
  ms: number,
  signal: AbortSignal,
  say: (text: string) => void,
) =>
  new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => resolve('done'), ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      say('The request was cancelled.');
      reject(new DOMException('Cancelled', 'AbortError'));
    });
  });

/** Hides the button of that name while nothing is on its way. */
const showWhilePending = (target: HTMLElement, form: WarForm, name: string) => {
  const button = [...target.querySelectorAll('button')].find(
    (node) => node.textContent === name,
  )!;
  const print = () => (button.hidden = !form.formState.isSubmitting);
  print();
  form.subscribe(print);
};

const example: Example = {
  featureId: 'FORM-A12-F14',
  title: 'Abort a submit that runs',
  description:
    '`abortSubmit()` aborts `context.signal`, sets `submitStatus` to `aborted` and calls `onSubmitAbort`. No error shows and a late answer is dropped. Leaving the page aborts too, unless `abortOnUnmount` is false.',
  expectedBehavior:
    'Cancel while it runs: the status is aborted, the request logs it and the button is free again.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'onUnmount',
      label: 'abortOnUnmount',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'latency',
      label: 'Server latency (seconds)',
      type: 'number',
      default: 10,
      min: 1,
      max: 10,
    },
  ],
  sources: demoSources(
    fields,
    'form.onSubmit = (values, { signal }) => fetch(url, { signal });\ncancel.onclick = () => form.abortSubmit?.();\nform.onSubmitAbort = () => tell();',
  ),
  async render(target, values) {
    const latency = Number(values['latency'] ?? 10) * 1000;
    const log = createElement(target, 'p', { 'data-log': '' });
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        abortOnUnmount: values['onUnmount'] !== false,
        onSubmit: (_sent, { signal }) =>
          request(latency, signal, (text) => (log.textContent = text)),
      },
      actions: {
        Cancel: (element) => element.abortSubmit?.(),
        'Unmount form': (element) => element.remove(),
      },
      panel: getSubmitState,
    });
    form.after(log);
    showWhilePending(target, form, 'Cancel');
  },
};

export default example;
