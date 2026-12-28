import { formatTime } from '@warlockcode/warui-core/i18n/formatters';
import { formattingExample, lines } from '../../lib/i18n-formatting-example.js';
import { check, choice } from '../../lib/element-example.js';

export default formattingExample({
  featureId: 'I18N-A04-F05',
  title: 'Time formatting',
  description: '12-hour and 24-hour clocks, with or without seconds.',
  expectedBehavior:
    'The hour cycle follows the locale unless one is chosen. Seconds are optional. Midnight and noon read as the locale writes them.',
  api: [
    {
      kind: 'function',
      name: 'formatTime(date, locale, options)',
      description:
        'Short style by default; `timeStyle: "medium"` adds seconds, `hourCycle` overrides the clock.',
    },
  ],
  controls: [
    choice('time', 'Time (UTC)', '00:00', ['00:00', '12:00', '15:30']),
    choice('hourCycle', 'Hour cycle', 'locale', ['locale', 'h12', 'h23']),
    check('seconds', 'Seconds'),
  ],
  code: `import { formatTime } from '@warlockcode/warui-core/i18n/formatters';

formatTime(date, 'en'); // "3:30 PM"
formatTime(date, 'en', { timeStyle: 'short', hourCycle: 'h23' }); // "15:30"`,
  draw(target, locale, { time, hourCycle, seconds }) {
    const date = new Date(`2026-03-08T${String(time)}:00Z`);
    target.append(
      lines(target.ownerDocument, [locale, 'en', 'es'], (each) =>
        formatTime(date, each, {
          timeStyle: seconds ? 'medium' : 'short',
          timeZone: 'UTC',
          ...(hourCycle !== 'locale' && { hourCycle: hourCycle as 'h23' }),
        }),
      ),
    );
  },
});
