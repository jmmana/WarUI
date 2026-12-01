import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F03',
  title: 'Native Date value type',
  description:
    'Values are native Date objects. The picker never mutates the Date it receives and always emits a new instance.',
  expectedBehavior:
    'Each emitted value reports instanceof Date true and "same reference as the input" false. The Date passed in keeps its original time. An Invalid Date is shown as invalid input.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'valueType',
      type: "'date' | …",
      description: "Set to 'date' to use native Date values.",
    },
  ],
  attributes: [['value-type', 'date']],
  props: () => ({ valueType: 'date' }),
  setup(h) {
    const input = new Date('2024-03-15T10:30:00Z');
    h.el.setValue(input, { silent: true });
    h.button('Emit and inspect', () => {
      h.el.setValue(new Date('2024-03-16T11:00:00Z'));
      const out = h.el.getValue();
      h.log(`instanceof Date: ${String(out instanceof Date)}`);
      h.log(
        `same reference as the input: ${String(out === input)}; input still ${input.toISOString()}`,
      );
    });
    h.button('Pass an Invalid Date', () => {
      h.el.setValue(new Date('nope'));
    });
  },
});
