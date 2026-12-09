import { choice } from '../../lib/element-example.js';
import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F03',
  title: 'Title and subtitle',
  expected:
    'Subtitles sit below or beside the title, and items without one reserve no space.',
  controls: [
    choice('position', 'subtitle-position', 'below', ['below', 'inline']),
  ],
  markup: (v) =>
    item(
      'plan',
      'Plan',
      ` subtitle="Billed monthly" subtitle-position="${v.position}"`,
    ) +
    item('team', 'Team') +
    `<war-accordion-item value="slots" subtitle-position="${v.position}"><strong slot="title">Slotted title</strong><small slot="subtitle">Slotted subtitle</small><p slot="panel">Both lines come from slots.</p></war-accordion-item>`,
});
