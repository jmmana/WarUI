import { check, pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F21',
  title: 'Programmatic selection methods',
  description:
    'select, deselect, toggle and clearSelection follow the rules of a click and say whether they changed the selection.',
  expectedBehavior:
    'The buttons select the week of today or clear it, and emit events unless silent is on.',
  controls: [check('silent', 'silent', false)],
  api: [
    {
      kind: 'Method',
      name: 'select(value, options?) / deselect(value, options?)',
      type: 'boolean',
      description:
        'A day, a Date (read as the day of this machine) or both ends of a range.',
    },
    {
      kind: 'Method',
      name: 'toggle(value, options?)',
      type: 'boolean',
      description: 'Without a value it still opens and closes the popup.',
    },
    {
      kind: 'Method',
      name: 'clearSelection(options?)',
      type: 'boolean',
      description:
        'Empties the selection; announce is what makes it announced.',
    },
  ],
  attributes: [['mode', 'week']],
  props: () => ({ mode: 'week', valueType: 'date' }),
  setup(h, v) {
    const options = { silent: Boolean(v.silent) };
    h.el.show();
    h.button('This week', () => {
      h.log(`select ${h.el.select(new Date(), options)}`);
    });
    h.button('Toggle today', () => {
      h.log(`toggle ${h.el.toggle(new Date(), options)}`);
    });
    h.button('Clear', () => {
      h.log(`clearSelection ${h.el.clearSelection(options)}`);
    });
  },
});
