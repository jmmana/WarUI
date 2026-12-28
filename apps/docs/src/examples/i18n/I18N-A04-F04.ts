import { formatDate } from '@warlockcode/warui-core/i18n/formatters';
import { formattingExample, lines } from '../../lib/i18n-formatting-example.js';
import { choice } from '../../lib/element-example.js';

export default formattingExample({
  featureId: 'I18N-A04-F04',
  title: 'Date formatting',
  description: 'Short, medium and long dates in an explicit time zone.',
  expectedBehavior:
    'The order of day, month and year follows the locale. The time zone is chosen, and can change the day. An invalid date gives an empty text.',
  api: [
    {
      kind: 'function',
      name: 'formatDate(date, locale, options)',
      description:
        'Medium style by default. Pass `timeZone` to fix the zone. Returns "" for an invalid date.',
    },
  ],
  controls: [
    {
      name: 'date',
      label: 'Instant (ISO 8601)',
      type: 'text',
      default: '1969-12-03T23:30:00Z',
    },
    choice('dateStyle', 'Style', 'medium', ['short', 'medium', 'long', 'full']),
    choice('timeZone', 'Time zone', 'UTC', [
      'UTC',
      'America/Bogota',
      'Europe/Madrid',
      'Asia/Tokyo',
    ]),
  ],
  code: `import { formatDate } from '@warlockcode/warui-core/i18n/formatters';

formatDate(date, 'en-GB', { dateStyle: 'short', timeZone: 'UTC' });
formatDate(new Date('nope'), 'en'); // ""`,
  draw(target, locale, { date, dateStyle, timeZone }) {
    target.append(
      lines(target.ownerDocument, [locale, 'en-US', 'en-GB'], (each) =>
        formatDate(new Date(String(date)), each, {
          dateStyle: dateStyle as 'short',
          timeZone: String(timeZone),
        }),
      ),
    );
  },
});
