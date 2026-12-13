import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A07-F09',
  title: 'Plural-aware count messages',
  expected:
    'Badges use locale digits and plural rules; counts describe headers without lengthening their names.',
  controls: [
    choice('locale', 'Locale', 'ar', ['en', 'ar', 'pl', 'ru', 'ja']),
    {
      name: 'count',
      label: 'First item count',
      type: 'number',
      default: 3,
      min: 0,
      max: 120,
    },
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.locale = String(values.locale);
    accordion.showItemCount = true;
    const count = Number(values.count);
    const forms =
      accordion.locale === 'ar'
        ? {
            zero: '{count} عناصر',
            one: '{count} عنصر',
            two: '{count} عنصران',
            few: '{count} عناصر',
            many: '{count} عنصرًا',
            other: '{count} عنصر',
          }
        : accordion.locale === 'pl'
          ? {
              one: '{count} element',
              few: '{count} elementy',
              many: '{count} elementów',
              other: '{count} elementu',
            }
          : accordion.locale === 'ru'
            ? {
                one: '{count} элемент',
                few: '{count} элемента',
                many: '{count} элементов',
                other: '{count} элемента',
              }
            : accordion.locale === 'ja'
              ? { other: '{count} 項目' }
              : { one: '{count} item', other: '{count} items' };
    accordion.messages = { itemCount: forms };
    accordion.items = [
      {
        id: 'first',
        header: 'Collection',
        count,
        content: 'Change the count to compare grammatical forms.',
      },
    ];
    log(
      `Category: ${new Intl.PluralRules(accordion.locale).select(count)} — ${accordion.formatCount(count)}`,
    );
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '120';
    slider.value = String(count);
    slider.setAttribute('aria-label', 'First item count');
    slider.addEventListener('input', () => {
      const count = Number(slider.value);
      accordion.items = [
        {
          id: 'first',
          header: 'Collection',
          count,
          content: 'Change the count to compare grammatical forms.',
        },
      ];
      log(
        `Category: ${new Intl.PluralRules(accordion.locale).select(count)} — ${accordion.formatCount(count)}`,
      );
    });
    accordion.before(slider);
    button('Read count', () => log(accordion.formatCount(count)));
  },
});
