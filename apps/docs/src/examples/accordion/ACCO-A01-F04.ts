import { choice } from '../../lib/element-example.js';
import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F04',
  title: 'Header icon',
  expected:
    'The icon and the indicator render on the chosen sides without overlapping.',
  controls: [
    choice('icon', 'icon-position', 'start', ['start', 'end']),
    choice('indicator', 'indicator-position', 'end', ['start', 'end', 'none']),
  ],
  markup: (v) =>
    ['Inbox', 'Archive']
      .map((name) =>
        item(
          name,
          name,
          ` icon-position="${v.icon}" indicator-position="${v.indicator}"`,
          '<span slot="icon">&#9679;</span>',
        ),
      )
      .join(''),
});
