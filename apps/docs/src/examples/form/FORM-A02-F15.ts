import type { WarFormUnmountPolicy } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `<div data-section>
${field('a02f15-street', 'Street', 'street')}
${field('a02f15-notes', 'Notes', 'notes')}
</div>
<div><button type="submit">Submit</button></div>`;

const POLICIES = ['keep-all', 'keep-value', 'remove'].map((value) => ({
  value,
  label: value,
}));

const example: Example = {
  featureId: 'FORM-A02-F15',
  title: 'Unmount policies',
  description:
    'unmountPolicy, on the form or per field, says what stays when a field leaves the page: all of it, the value only (no messages, no rules), or nothing. unregister(path, { keepValue, keepError, keepDirty }) works at any time. A required field kept while hidden can block a submit with no message to see.',
  expectedBehavior:
    'Hide the section and submit: the payload follows the policy, and showing it again brings retained values back.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'policy',
      label: 'Form policy',
      type: 'select',
      default: 'keep-all',
      options: POLICIES,
    },
    {
      name: 'notes',
      label: 'Policy of notes',
      type: 'select',
      default: 'form',
      options: [{ value: 'form', label: 'form' }, ...POLICIES],
    },
  ],
  sources: demoSources(
    fields,
    "form.unmountPolicy = 'remove';\nform.fields = { notes: { unmountPolicy: 'keep-value' } };\nform.unregister('street', { keepDirty: true });",
  ),
  async render(target, values) {
    const own = String(values['notes'] ?? 'form');
    let section: Element | undefined;
    let sent: unknown;
    await renderFormDemo(target, {
      fields,
      properties: {
        unmountPolicy: String(
          values['policy'] ?? 'keep-all',
        ) as WarFormUnmountPolicy,
        fields:
          own === 'form'
            ? {}
            : { notes: { unmountPolicy: own as WarFormUnmountPolicy } },
      },
      actions: {
        'Show or hide the section': (form) => {
          const inner = form.querySelector('form')!;
          const shown = inner.querySelector('[data-section]');
          if (shown) {
            section = shown;
            shown.remove();
          } else inner.prepend(section!);
        },
        'Unregister street': (form) => form.unregister('street'),
      },
      panel: (form) => ({
        values: form.getValues(),
        dirty: form.dirtyFields,
        touched: form.touchedFields,
        sent,
      }),
      setup: (form) =>
        form.addEventListener('war-form-submit', (event) => {
          sent = (event as CustomEvent<{ values: unknown }>).detail.values;
          void form.setValues({});
        }),
    });
  },
};

export default example;
