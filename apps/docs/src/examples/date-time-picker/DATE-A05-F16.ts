import { check, pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F16',
  title: 'Custom month cell template',
  description:
    'renderMonthCell draws the content of each month; selection, focus, disabled styling and ARIA stay with the component.',
  expectedBehavior:
    'Each month shows a sample price. Clicking the price selects the month. Avoid buttons or links inside a cell: a cell is already a button.',
  controls: [
    check('template', 'template', true),
    check('badge', 'show badge', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'renderMonthCell',
      type: '(context) => unknown',
      description:
        'context: date, label, isSelected, isDisabled, isCurrent, isFocused. The content is read as the description of the cell.',
    },
  ],
  attributes: [['mode', 'month']],
  props: (v) => ({
    mode: 'month',
    variant: 'inline',
    valueType: 'date',
    renderMonthCell: v.template
      ? (context: { date: Date; label: string }) => {
          const price = 80 + context.date.getUTCMonth() * 5;
          return v.badge ? `${context.label} · $${price}` : context.label;
        }
      : undefined,
  }),
  setup(h) {
    h.el.show();
  },
});
