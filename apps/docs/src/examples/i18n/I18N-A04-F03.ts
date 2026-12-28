import { formatCompactNumber } from '@warlockcode/warui-core/i18n/format-compact-number';
import { formatPercent } from '@warlockcode/warui-core/i18n/formatters';
import { formattingExample, make } from '../../lib/i18n-formatting-example.js';

/** Hidden from sight, read by screen readers. */
const HIDDEN =
  'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';

export default formattingExample({
  featureId: 'I18N-A04-F03',
  title: 'Percent and compact numbers',
  description: 'Percentages and compact notation such as 1.2K.',
  expectedBehavior:
    'Move the slider: both forms follow the locale. The compact form is for the eye; assistive technology reads the exact number.',
  api: [
    {
      kind: 'function',
      name: 'formatPercent(ratio, locale, options)',
      description: '0.12 is 12 %.',
    },
    {
      kind: 'function',
      name: 'formatCompactNumber(value, locale, options)',
      description:
        'Returns `{ text, exact }`. `formatCount(value, max, locale, { compact })` stays for badge counts.',
    },
  ],
  code: `import { formatCompactNumber } from '@warlockcode/warui-core/i18n/format-compact-number';
import { formatPercent } from '@warlockcode/warui-core/i18n/formatters';

formatPercent(0.12, 'de'); // "12 %"
const { text, exact } = formatCompactNumber(1234, 'en'); // "1.2K", "1,234"
// <span aria-hidden="true">\${text}</span><span class="visually-hidden">\${exact}</span>`,
  draw(target, locale) {
    const doc = target.ownerDocument;
    const slider = make(doc, 'input', '', {
      type: 'range',
      min: '0',
      max: '2000000',
      step: '50',
      value: '1250',
      'aria-label': 'Value',
    }) as HTMLInputElement;
    const output = make(doc, 'p', '', { lang: locale });
    const show = () => {
      const value = Number(slider.value);
      const { text, exact } = formatCompactNumber(value, locale);
      output.replaceChildren(
        make(doc, 'span', text, { 'aria-hidden': 'true' }),
        make(doc, 'span', exact, { style: HIDDEN }),
        ` · ${formatPercent(value / 2_000_000, locale, { maximumFractionDigits: 1 })}`,
      );
    };
    slider.addEventListener('input', show);
    show();
    target.append(slider, output);
  },
});
