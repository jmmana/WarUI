import {
  accordionHeaderRenderer,
  accordionIndicatorRenderer,
  type WarAccordionIconStyle,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

const rows = [
  { value: 'inbox', header: 'Inbox', count: 3 },
  { value: 'spam', header: 'Spam', count: 0 },
  { value: 'sent', header: 'Sent', count: 12 },
];

export default accordionExample({
  id: 'ACCO-A13-F13',
  title: 'Typed render customization (header, icon, panel)',
  expected:
    'Custom renderers update live. aria-expanded and the indicator aria-hidden stay unchanged.',
  controls: [
    check('header', 'custom header', true),
    choice('icon', 'icon style', 'plus-minus', ['chevron', 'plus-minus', 'none']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = rows.map((row) => ({ value: row.value, header: row.header, content: `${row.header} messages` }));
    void accordion.updateComplete.then(() => {
      for (const item of accordion.getItems()) {
        item.renderIndicator = accordionIndicatorRenderer(values.icon as WarAccordionIconStyle);
        item.renderHeader = values.header
          ? accordionHeaderRenderer(rows, (row) => `${row.header} (${row.count})`)
          : undefined;
        item.requestUpdate();
      }
      log('renderHeader and renderIndicator applied; ARIA state is untouched');
    });
  },
});
