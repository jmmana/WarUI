import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import type { WarForm } from '@warlockcode/warui';

const row = (at: number) => `<div data-war-array="items[${at}]">
${field(`a05f26-item-${at}`, `Item ${at + 1}`, `items[${at}].item`)}
${field(`a05f26-qty-${at}`, `Quantity ${at + 1}`, `items[${at}].qty`)}
</div>`;

const fields = `${field('a05f26-name', 'Name', 'name')}
${field('a05f26-mail', 'Mail', 'mail', 'type="email"')}
<fieldset data-war-array="items"><legend>Items</legend>
${row(0)}
${row(1)}
</fieldset>
<button type="submit">Send order</button>`;

const names = [
  'name',
  'mail',
  'items[0].item',
  'items[0].qty',
  'items[1].item',
  'items[1].qty',
];

const events = [
  'invalid',
  'errors-change',
  'server-errors-applied',
  'error',
  'success',
];

const getOptions = (list: readonly string[]) =>
  list.map((value) => ({ value, label: value }));

/** Events, focus moves and what is announced, in the order they happen. */
function watch(form: WarForm, say: (line: string) => void): void {
  for (const name of events)
    form.addEventListener(`war-form-${name}`, () => say(name));
  form.addEventListener('focusin', (event) => {
    const target = event.composedPath()[0] as Element;
    say(`focus ${target.getAttribute('name') ?? target.localName}`);
  });
  // The live regions of the page, written after a short wait.
  const said = new WeakMap<Element, string>();
  const observer = new MutationObserver(() => {
    if (!form.isConnected) return observer.disconnect();
    for (const region of document.querySelectorAll('[data-war-live-region]')) {
      const text = region.textContent;
      if (text && text !== said.get(region)) say(`announced: ${text}`);
      said.set(region, text);
    }
  });
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}

const example: Example = {
  featureId: 'FORM-A05-F26',
  title: 'A whole error flow',
  description:
    'Rules, a failed submit with summary and focus, server messages on rows, fixes, then success. The log shows the fixed order: stopped by the rules: invalid, errors-change, focus, announcement; refused by the server: errors-change, server-errors-applied, error, focus, announcement; then success.',
  expectedBehavior:
    'Each scenario writes the same log every time, with one announcement per event.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'summary', label: 'errorSummary', type: 'checkbox', default: true },
    { name: 'step', label: 'Step by step', type: 'checkbox', default: false },
    {
      name: 'mode',
      label: 'errorDisplayMode',
      type: 'select',
      default: 'submitted',
      options: getOptions(['immediate', 'touched', 'dirty', 'submitted']),
    },
    {
      name: 'strategy',
      label: 'liveAnnouncements.strategy',
      type: 'select',
      default: 'off',
      options: getOptions(['off', 'first', 'count', 'full']),
    },
    {
      name: 'focus',
      label: 'errorFocus',
      type: 'select',
      default: 'field',
      options: getOptions(['field', 'summary', 'none']),
    },
  ],
  sources: demoSources(
    fields,
    "form.submitHandler = async () => ({ errors: { 'items[1].qty': 'Only 2 left' } });\nform.addEventListener('war-form-server-errors-applied', track);",
  ),
  async render(target, values) {
    let answer: object | undefined;
    const strategy = values['strategy'] ?? 'off';
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        errorSummary: values['summary'] !== false,
        errorDisplayMode: (values['mode'] as 'submitted') ?? 'submitted',
        errorFocus: (values['focus'] as 'summary') ?? 'field',
        ...(strategy !== 'off' && {
          liveAnnouncements: { strategy: strategy as 'first' },
        }),
        fields: Object.fromEntries(
          names.map((name) => [name, { rules: { required: true } }]),
        ),
        submitHandler: () => Promise.resolve(answer),
      },
      panel: (element) => element.getErrors(),
    });
    const bar = createElement(target, 'div', { role: 'group' });
    const log = createElement(target, 'div', {
      role: 'log',
      'aria-label': 'Event timeline',
      tabindex: '0',
    });
    log.style.cssText = 'max-height:14rem;overflow:auto';
    target.append(bar, log);
    watch(form, (line) => {
      const item = createElement(log, 'p', {});
      item.textContent = line;
      log.append(item);
    });
    const fill = () =>
      form.batch(() => {
        for (const name of names)
          void form.setValue(name, name === 'mail' ? 'ana@example.com' : '1');
      });
    const send = async (next?: object) => {
      answer = next;
      await form.submit();
      // The announcement comes a moment later: it is logged before what follows.
      await new Promise((resolve) => setTimeout(resolve, 300));
    };
    const client = [() => form.reset(), () => send()];
    const server = [
      fill,
      () => send({ errors: { 'items[1].qty': 'Only 2 left' } }),
    ];
    const success = [
      fill,
      () => form.setValue('items[1].qty', '2'),
      () => send(),
    ];
    const scenarios = {
      'Client fail': client,
      'Server fail': server,
      Success: success,
      Mixed: [...client, ...server, ...success],
    };
    let steps: (() => unknown)[] = [];
    const next = async () => {
      // A new set of options draws a new form: the old run ends here.
      if (!form.isConnected) return;
      await steps.shift()?.();
    };
    for (const [label, run] of Object.entries(scenarios)) {
      const button = createElement(bar, 'button', { type: 'button' });
      button.textContent = label;
      bar.append(button);
      button.addEventListener('click', () => {
        log.replaceChildren();
        steps = [...run];
        void (async () => {
          do await next();
          while (values['step'] !== true && steps.length);
        })();
      });
    }
    const step = createElement(bar, 'button', { type: 'button' });
    step.textContent = 'Next step';
    bar.append(step);
    step.addEventListener('click', () => void next());
  },
};

export default example;
