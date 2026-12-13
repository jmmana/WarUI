import { accordionExample } from '../../lib/accordion-example.js';
import { choice, check } from '../../lib/element-example.js';

const categories = ['Account', 'Privacy', 'Notifications'];

export default accordionExample({
  id: 'ACCO-A09-F15',
  title: 'Stacked sticky section and item headers',
  expected:
    'In stack mode the section heading sticks first and the item header directly beneath it. In replace mode only the most specific header is pinned.',
  controls: [
    check('sections', 'stickySections', true),
    choice('stacking', 'stickyStacking', 'stack', ['stack', 'replace']),
  ],
  markup: () => '',
  setup(accordion, values) {
    const filler = 'Long policy text. '.repeat(300);
    accordion.items = categories.flatMap((category) =>
      [1, 2].map((n) => ({
        value: `${category}-${n}`,
        header: `${category} ${n}`,
        content: filler,
        category,
      })),
    );
    accordion.groupField = 'category';
    accordion.groups = categories.map((id) => ({ id }));
    accordion.defaultExpanded = ['Privacy-1'];
    accordion.stickyHeaders = true;
    accordion.stickySections = Boolean(values.sections);
    accordion.stickyStacking =
      values.stacking === 'replace' ? 'replace' : 'stack';
  },
});
