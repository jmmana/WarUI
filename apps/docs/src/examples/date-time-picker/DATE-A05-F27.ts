import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F27',
  title: 'Current, selected and focused period states',
  description:
    'Today is outlined and bold, the selection is filled and focus draws a ring; cellClass adds names beside them.',
  expectedBehavior:
    'The year view shows a selection other than this year. The three states stay apart, also on one cell.',
  controls: [
    check('highlightToday', 'highlightToday', true),
    select('theme', 'theme', 'light', ['light', 'dark', 'high-contrast']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'showTodayIndicator',
      type: 'boolean',
      description: 'Marks today; `true` by default.',
    },
    {
      kind: 'Property',
      name: 'cellClass',
      type: '(context) => string | undefined',
      description:
        'Class and part names to add, styled with ::part(). State attributes stay.',
    },
  ],
  attributes: [['mode', 'year']],
  props: (v) => ({
    mode: 'year',
    variant: 'inline',
    valueType: 'date',
    showTodayIndicator: v.highlightToday,
    cellClass: (context: { date: Date }) =>
      context.date.getUTCFullYear() % 4 === 0 ? 'leap' : undefined,
  }),
  setup(h, v) {
    if (v.theme === 'dark') h.el.setAttribute('data-war-theme', 'dark');
    if (v.theme === 'high-contrast') h.el.setAttribute('contrast', 'high');
    h.el.show();
    void h.el.updateComplete.then(() => {
      h.el.select(new Date(Date.UTC(new Date().getFullYear() - 2, 0, 1)));
    });
  },
});
