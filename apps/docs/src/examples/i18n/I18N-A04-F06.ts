import { formatTimeDistance } from '@warlockcode/warui-core/i18n/format-time-distance';
import { formattingExample, make } from '../../lib/i18n-formatting-example.js';
import { choice } from '../../lib/element-example.js';

/** Room for the longest phrase, so a tick moves nothing around it. */
const STEADY =
  'display:inline-block;min-inline-size:24ch;font-variant-numeric:tabular-nums;white-space:nowrap';

export default formattingExample({
  featureId: 'I18N-A04-F06',
  title: 'Relative time',
  description: '"3 minutes ago" and "in 2 days", kept up to date.',
  expectedBehavior:
    'The text changes every second. Intl.RelativeTimeFormat writes it, the unit is chosen from the distance, and its reserved width keeps the text after it still.',
  api: [
    {
      kind: 'function',
      name: 'formatTimeDistance(date, locale, options)',
      description:
        'Chooses the unit. `now` defaults to the current time; other options are those of `Intl.RelativeTimeFormat`.',
    },
    {
      kind: 'function',
      name: 'formatRelativeTime(amount, unit, locale, options)',
      description: 'For a unit you choose.',
    },
  ],
  controls: [
    choice('offset', 'Seconds from now', '-55', [
      '0',
      '-55',
      '-3590',
      '172800',
    ]),
  ],
  code: `import { formatTimeDistance } from '@warlockcode/warui-core/i18n/format-time-distance';

setInterval(() => (node.textContent = formatTimeDistance(sentAt, 'en')), 1000);
// Reserve the width: min-inline-size: 24ch; font-variant-numeric: tabular-nums;`,
  draw(target, locale, { offset }) {
    const doc = target.ownerDocument;
    const date = Date.now() + Number(offset) * 1000;
    const output = make(doc, 'span', '', { lang: locale, style: STEADY });
    const show = () => {
      output.textContent = formatTimeDistance(date, locale);
    };
    show();
    const timer = setInterval(() => {
      if (output.isConnected) show();
      else clearInterval(timer);
    }, 1000);
    const line = make(doc, 'p');
    line.append(output, make(doc, 'span', ' · message'));
    target.append(line);
  },
});
