import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F25',
  title: 'Change reason metadata',
  description:
    'Every value-input and value-change carries a source and the previous value in the same type.',
  expectedBehavior:
    'Typing reports source "typing", clear reports "clear", setValue reports "api", a form reset reports "reset" and normalize-on-receive reports "normalization". previousValue always has the same type as value.',
  controls: [],
  api: [
    {
      kind: 'Event detail',
      name: 'source',
      type: "'selection' | 'typing' | 'commit' | 'clear' | 'api' | 'normalization' | 'reset'",
      description: 'Why the value changed.',
    },
    {
      kind: 'Event detail',
      name: 'previousValue',
      type: 'unknown',
      description: 'The earlier value in the emitted type.',
    },
  ],
  attributes: [
    ['value-type', 'iso'],
    ['default-value', '2024-03-15T10:30:00.000Z'],
  ],
  props: () => ({
    valueType: 'iso',
    defaultValue: '2024-03-15T10:30:00.000Z',
    clearable: true,
  }),
  setup(h) {
    h.button('Type a time', () => {
      const input = h.el.shadowRoot?.querySelector('input');
      if (!input) return;
      input.value = '2024-03-15 11:45';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    h.button(
      'setValue (api)',
      () => void h.el.setValue('2024-04-01T00:00:00.000Z'),
    );
    h.button('clear()', () => void h.el.clear());
    h.button('Form reset', () => h.el.formResetCallback());
  },
});
