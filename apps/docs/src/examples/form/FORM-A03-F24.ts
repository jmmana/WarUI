import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const names = ['name', 'email', 'city'];
const fields = names
  .map((name) => field(`a03f24-${name}`, name, name))
  .join('\n');

const example: Example = {
  featureId: 'FORM-A03-F24',
  title: 'The state of validation',
  description:
    'getFieldState(name), getGroupState(name) and form.state answer frozen snapshots with valid, invalid, pending, touched, dirty and validated. war-form-validation-state-change carries { previous, next }, once per tick and only when something moved; subscribe(selector, listener) runs only when the selected slice changes.',
  expectedBehavior:
    'The inspector follows the chosen field as you type and leave it.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'field',
      label: 'inspected field',
      type: 'select',
      default: 'email',
      options: names.map((value) => ({ value, label: value })),
    },
    { name: 'log', label: 'event log', type: 'checkbox', default: false },
    {
      name: 'selector',
      label: 'subscribe to errors.email',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "form.addEventListener('war-form-validation-state-change', ({ detail }) => console.log(detail.previous, detail.next));\nform.subscribe((state) => state.errors.email, (error) => console.log(error));",
  ),
  async render(target, values) {
    const name = String(values['field'] ?? 'email');
    const form = await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        fields: {
          name: { rules: { required: true } },
          email: { rules: { required: true, email: true } },
        },
      },
      panel: (element) => {
        const { valid, touched, dirty, validated, error } =
          element.getFieldState(name);
        return { valid, touched, dirty, validated, error };
      },
    });
    const log = target.ownerDocument.createElement('ol');
    log.setAttribute('aria-label', 'Event log');
    log.dataset['log'] = '';
    target.append(log);
    const say = (text: string) => {
      const item = target.ownerDocument.createElement('li');
      item.textContent = text;
      log.append(item);
    };
    if (values['log'] === true)
      form.addEventListener('war-form-validation-state-change', (event) => {
        const { previous, next } = (
          event as CustomEvent<{
            previous: { valid: boolean };
            next: { valid: boolean };
          }>
        ).detail;
        say(`valid ${previous.valid} -> ${next.valid}`);
      });
    if (values['selector'] === true)
      form.subscribe(
        (state) => state.errors['email']?.[0],
        (error) => say(`email: ${String(error)}`),
      );
  },
};

export default example;
