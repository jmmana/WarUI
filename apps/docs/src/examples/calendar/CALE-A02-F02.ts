import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/month-view.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(document.querySelector('#host'), {
  locale: 'de-DE',
  firstDay: 1,
  dayHeaderFormat: 'short',
  initialDate: '2025-03-15',
});
view.mount();

// Change at runtime without remounting
view.setOptions({ locale: 'ja-JP', firstDay: 0 });`;

const option = (value: string) => ({ value, label: value });

export default {
  featureId: 'CALE-A02-F02',
  title: 'Month view: first day of week and locale',
  description:
    'Choose which weekday starts each row and localise weekday names, month title and day numbers with Intl.',
  expectedBehavior:
    'Changing firstDay rotates the header columns and recomputes the leading days. Changing locale updates weekday names, the month title and the day numbers, including the numbering system where the locale uses one. When firstDay is not set explicitly, the locale default is applied. Out-of-range firstDay values are clamped to 0-6 and an unknown locale falls back to en-US.',
  status: 'experimental',
  controls: [
    {
      name: 'firstDay',
      label: 'firstDay',
      type: 'select',
      default: '0',
      options: ['0', '1', '2', '3', '4', '5', '6'].map(option),
    },
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en-US',
      options: ['en-US', 'de-DE', 'ar-EG', 'ja-JP', 'fr-FR'].map(option),
    },
    {
      name: 'dayHeaderFormat',
      label: 'dayHeaderFormat',
      type: 'select',
      default: 'short',
      options: ['narrow', 'short', 'long'].map(option),
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'firstDay',
      description:
        '0 = Sunday to 6 = Saturday. Overrides the locale default. Non-integers are truncated and out-of-range values clamped, with a development warning.',
      type: 'number',
    },
    {
      kind: 'Option',
      name: 'locale',
      description:
        'BCP 47 locale for headers, title, day numbers and aria-labels. Sets lang on the root. Unknown locales fall back to en-US.',
      type: 'string',
    },
    {
      kind: 'Option',
      name: 'dayHeaderFormat',
      description: 'Weekday header style. Full names stay available in aria-label.',
      type: "'narrow' | 'short' | 'long'",
    },
    {
      kind: 'Option',
      name: 'titleFormat',
      description: 'Intl.DateTimeFormat options for the month title. Defaults to long month and numeric year.',
      type: 'Intl.DateTimeFormatOptions',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const host = doc.createElement('div');
    const view = new WarMonthView(host, {
      initialDate: '2025-03-15',
      firstDay: Number(values.firstDay),
      locale: String(values.locale),
      dayHeaderFormat: values.dayHeaderFormat as 'narrow' | 'short' | 'long',
    });
    view.mount();
    target.append(host);
  },
} satisfies Example;