import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F07',
  title: 'Two-way binding across framework wrappers',
  description:
    'Every wrapper maps to the same core contract: a value property and the value-change event, with no extra emissions.',
  expectedBehavior:
    'Two pickers are bound through a host variable the way a wrapper does it (value in, value-change out). Editing either one updates the other, and the log shows exactly one value-change per edit and none for the programmatic update.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'value',
      type: 'unknown',
      description:
        'Maps to React value, Angular [value]/ControlValueAccessor, Vue modelValue, Blazor @bind-Value.',
    },
    {
      kind: 'Event',
      name: 'war-value-change',
      type: 'CustomEvent',
      description:
        'Maps to onChange, (valueChange), update:modelValue, ValueChanged.',
    },
  ],
  attributes: [],
  script:
    "// what a generated wrapper does\npicker.value = hostState;\npicker.addEventListener('war-value-change', (e) => {\n  hostState = e.detail.value;\n});",
  props: () => ({ value: new Date('2024-03-15T10:30:00Z') }),
  setup(h) {
    const twin = h.doc.createElement('war-date-time-picker') as typeof h.el;
    twin.setAttribute('time-zone', 'UTC');
    twin.setAttribute('label', 'Twin picker');
    twin.value = h.el.value;
    h.toolbar.append(twin);
    const link = (from: typeof h.el, to: typeof h.el, name: string) =>
      from.addEventListener('war-value-change', (e) => {
        const next = (e as CustomEvent<{ value: unknown }>).detail.value;
        from.value = next;
        to.value = next;
        h.log(`${name} -> host state updated`);
      });
    link(h.el, twin, 'main');
    link(twin, h.el, 'twin');
  },
});
