import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';
import type { WarAccordionHeaderTextOverflow } from '@warlockcode/warui';

export default accordionExample({
  id: 'ACCO-A07-F18',
  title: 'Pseudo-localization stress harness',
  expected:
    'All component-generated messages and headers receive markers. Ellipsis follows inline-end; clamp preserves the full accessible name and exposes a tooltip on keyboard focus.',
  controls: [
    choice('pseudo', 'Pseudo-localize', 'off', [
      'off',
      'accented',
      'expanded',
      'rtl-pseudo',
    ]),
    {
      name: 'expansion',
      label: 'Expansion percent',
      type: 'number',
      default: 60,
      min: 0,
      max: 100,
    },
    choice('overflow', 'Header overflow', 'wrap', [
      'wrap',
      'ellipsis',
      'clamp',
    ]),
    {
      name: 'lines',
      label: 'Header max lines',
      type: 'number',
      default: 2,
      min: 0,
      max: 6,
    },
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    const pseudo = (text: string): string => {
      if (values.pseudo === 'off') return text;
      const marked =
        values.pseudo === 'expanded'
          ? text
          : text.replace(/\{[^{}]+\}|[aeiou]/g, (letter) =>
              letter.startsWith('{')
                ? letter
                : { a: 'à', e: 'ë', i: 'ï', o: 'ô', u: 'ü' }[letter]!,
            );
      return `[${marked}${'～'.repeat(Math.ceil((text.length * Number(values.expansion)) / 100))}]`;
    };
    const base = accordion.localizedMessages;
    accordion.messages = Object.fromEntries(
      Object.entries(base).map(([key, value]) => [
        key,
        typeof value === 'string'
          ? pseudo(value)
          : Object.fromEntries(
              Object.entries(value).map(([category, text]) => [
                category,
                pseudo(typeof text === 'string' ? text : ''),
              ]),
            ),
      ]),
    );
    accordion.dir = values.pseudo === 'rtl-pseudo' ? 'rtl' : 'ltr';
    accordion.searchable = true;
    accordion.showBulkControls = true;
    accordion.showItemCount = true;
    accordion.headerTextOverflow =
      values.overflow as WarAccordionHeaderTextOverflow;
    accordion.headerMaxLines = Math.max(1, Number(values.lines));
    accordion.items = [
      'Shipping and international delivery',
      'Returns and warranty',
    ].map((header, index) => ({
      id: `stress-${index}`,
      header: pseudo(header),
      content: pseudo('Example content'),
      count: index + 1,
    }));
    log('Tab to a truncated header to reveal its full title.');
    button('Show loading text', () => {
      accordion.loading = !accordion.loading;
    });
  },
});
