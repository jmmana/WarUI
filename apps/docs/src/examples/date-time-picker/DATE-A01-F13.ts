import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F13',
  title: 'Invalid input state and raw text preservation',
  description:
    'Text that cannot become a value is kept as typed and reported with a reason code.',
  expectedBehavior:
    'Type 2024-02-30 10:00 and press Enter: the text stays, the field is marked invalid and war-invalid carries the raw text and reason "impossible-date". Text like "hello" reports "unparseable". A valid commit clears the invalid state.',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'war-invalid',
      type: 'CustomEvent<{ text, reason }>',
      description:
        "reason is 'unparseable', 'impossible-date' or 'out-of-range'.",
    },
    {
      kind: 'Method',
      name: 'getInputText()',
      type: '() => string',
      description: 'The raw text, including invalid text.',
    },
  ],
  attributes: [['mode', 'datetime']],
  describe: (h) => `inputText = ${JSON.stringify(h.el.getInputText())}`,
  setup(h) {
    h.el.addEventListener('input', () => h.refresh());
    h.note('Try', '2024-02-30 10:00 · hello · 2024-03-01 08:00');
  },
});
