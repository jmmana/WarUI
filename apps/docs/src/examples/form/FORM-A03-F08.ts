import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

/** The five rules of the password, by key: what each asks and its setting. */
const RULES: Record<string, readonly [string, unknown]> = {
  required: ['Not empty', {}],
  minLength: ['At least 8 characters', { value: 8 }],
  maxLength: ['At most 16 characters', { value: 16 }],
  pattern: ['Has a digit', { regex: /\d/, fullMatch: false }],
  match: ['Equals the confirmation', { field: 'confirm' }],
};

const fields = `${field('a03f08', 'Password', 'password')}
${field('a03f08-confirm', 'Confirm password', 'confirm')}`;

/** The list of rules: each says whether it is met, and can be moved. */
function renderRules(
  target: HTMLElement,
  form: WarForm,
  strategy: 'firstError' | 'all',
  isList: boolean,
): void {
  const list = createElement(target, 'ol', { 'aria-label': 'Password rules' });
  target.append(list);
  let order = Object.keys(RULES);
  const paint = () => {
    const failed = form
      .getFieldState('password')
      .errors.map((result) => result.key);
    const stop = strategy === 'all' ? order.length : order.indexOf(failed[0]!);
    for (const [at, item] of [...list.children].entries()) {
      const key = order[at]!;
      item.querySelector('[data-state]')!.textContent = failed.includes(key)
        ? 'not met'
        : stop >= 0 && at > stop
          ? 'not checked'
          : 'met';
    }
    list.hidden = !isList;
  };
  const apply = async () => {
    const rules = Object.fromEntries(
      order.map((key, at) => [
        key,
        { ...(RULES[key]![1] as object), order: at },
      ]),
    );
    form.fields = { password: { rules } };
    await form.updateComplete;
    await form.checkValidity();
    paint();
  };
  const move = (key: string, to: number) => {
    const next = order.filter((other) => other !== key);
    next.splice(Math.max(0, to), 0, key);
    order = next;
    draw();
    void apply();
  };
  const draw = () => {
    list.replaceChildren(
      ...order.map((key, at) => {
        const item = createElement(target, 'li', { draggable: 'true' });
        item.innerHTML = `${RULES[key]![0]}: <b data-state></b> `;
        const up = createElement(target, 'button', {
          type: 'button',
          'aria-label': `Move up: ${RULES[key]![0]}`,
        });
        up.textContent = 'Up';
        up.addEventListener('click', () => move(key, at - 1));
        item.addEventListener('dragstart', (event) =>
          event.dataTransfer?.setData('text/plain', key),
        );
        item.addEventListener('dragover', (event) => event.preventDefault());
        item.addEventListener('drop', (event) => {
          event.preventDefault();
          const moved = event.dataTransfer?.getData('text/plain');
          if (moved && moved !== key) move(moved, at);
        });
        item.append(up);
        return item;
      }),
    );
    paint();
  };
  form.addEventListener('war-form-field-validated', () => paint());
  draw();
  void apply();
}

const example: Example = {
  featureId: 'FORM-A03-F08',
  title: 'Rule order and strategy',
  description:
    'Rules run in the order they are declared; `order` on a rule moves it. validationStrategy is firstError (default) or all, on the form or in fields[path]. getFieldState() gives errors and firstError.',
  expectedBehavior:
    'firstError shows only the first broken rule and checks no later one; all marks every rule as met or not met. An empty value fails required alone.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'strategy',
      label: 'validationStrategy',
      type: 'select',
      default: 'firstError',
      options: [
        { value: 'firstError', label: 'firstError' },
        { value: 'all', label: 'all' },
      ],
    },
    {
      name: 'display',
      label: 'Display',
      type: 'select',
      default: 'checklist',
      options: [
        { value: 'checklist', label: 'checklist' },
        { value: 'single', label: 'single message' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.validationStrategy = 'all';\nform.fields = {\n  password: { rules: { required: true, minLength: 8, pattern: { regex: /\\d/, fullMatch: false, order: 0 } } },\n};",
  ),
  async render(target, values) {
    const strategy = values['strategy'] === 'all' ? 'all' : 'firstError';
    const form = await renderFormDemo(target, {
      fields,
      properties: { validateOn: 'change', validationStrategy: strategy },
      panel: (element) => ({ errors: element.getErrors() }),
    });
    renderRules(target, form, strategy, values['display'] !== 'single');
  },
};

export default example;
