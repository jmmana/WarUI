import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState, sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f06-item', 'Item', 'item', 'value="Coffee"')}
<button type="submit">Order</button>`;

/** A button that clicks the submit button five times in 200 ms. */
function createRapidFire(target: HTMLElement, form: WarForm) {
  const button = createElement(target, 'button', { type: 'button' });
  button.textContent = 'Rapid fire';
  button.addEventListener('click', () => {
    const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
    const item = form.querySelector<HTMLInputElement>('[name="item"]')!;
    void (async () => {
      for (let shot = 1; shot <= 5; shot++) {
        item.value = `Coffee ${shot}`;
        item.dispatchEvent(new Event('input', { bubbles: true }));
        submit.click();
        await sleep(40);
      }
    })();
  });
  return button;
}

const example: Example = {
  featureId: 'FORM-A12-F06',
  title: 'Duplicate submit protection',
  description:
    '`duplicateSubmitStrategy` says what a submit does while one is on its way: `ignore` drops it and calls `onSubmitIgnored`, `queueLatest` keeps the last one and sends it afterwards, `allow` sends it too. `formState.acceptedSubmitCount` counts the ones that went out.',
  expectedBehavior:
    'With five submits in 200 ms, ignore sends one request, queueLatest two (the first and the last) and allow five.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'strategy',
      label: 'Duplicate strategy',
      type: 'select',
      default: 'ignore',
      options: ['ignore', 'queueLatest', 'allow'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'latency',
      label: 'Server latency (seconds)',
      type: 'number',
      default: 1,
      min: 0,
      max: 5,
    },
  ],
  sources: demoSources(
    fields,
    "form.duplicateSubmitStrategy = 'queueLatest';\nform.onSubmit = (values) => send(values);\nform.onSubmitIgnored = (values) => console.log('dropped', values.item);",
  ),
  async render(target, values) {
    const latency = Number(values['latency'] ?? 1) * 1000;
    const requests: unknown[] = [];
    const ignored: unknown[] = [];
    const log: string[] = [];
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        duplicateSubmitStrategy: values['strategy'] ?? 'ignore',
        onSubmit: async (data: Record<string, unknown>) => {
          requests.push(data['item']);
          const at = log.push(`${String(data['item'])}: sent`) - 1;
          await sleep(latency);
          log[at] = `${String(data['item'])}: answered`;
        },
        onSubmitIgnored: (data: Record<string, unknown>) => {
          ignored.push(data['item']);
          log.push(`${String(data['item'])}: ignored`);
        },
      },
      panel: (element) => ({
        requests,
        ignored,
        log,
        submitCount: element.submitCount,
        acceptedSubmitCount: element.formState.acceptedSubmitCount ?? 0,
        ...getSubmitState(element),
      }),
    });
    form.before(createRapidFire(target, form));
  },
};

export default example;
