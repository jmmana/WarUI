import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/month-view.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(document.querySelector('#host'), {
  initialDate: '2025-03-15',
  height: 'auto',
  datesSet: ({ start, end, activeMonth }) => console.log(start, end, activeMonth),
});
view.mount();
console.log(view.getDate());`;

const now = new Date();
const pad = (value: number) => String(value).padStart(2, '0');
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export default {
  featureId: 'CALE-A02-F01',
  title: 'Month view: basic month grid',
  description:
    'A classic month grid with seven day columns, weekday headers and a day number in each cell, working without any configuration.',
  expectedBehavior:
    'The grid shows the month containing initialDate with 7 columns and a header row of weekday names. Changing initialDate re-renders the correct month. Changing height resizes the rows so they fill the available space evenly. The log lists each datesSet call.',
  status: 'experimental',
  controls: [
    { name: 'initialDate', label: 'initialDate (YYYY-MM-DD)', type: 'text', default: today },
    {
      name: 'height',
      label: 'height',
      type: 'select',
      default: 'auto',
      options: [
        { value: 'auto', label: 'auto' },
        { value: '600px', label: '600px' },
        { value: '100%', label: '100%' },
      ],
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'initialDate',
      description: 'Date the month is anchored on. Defaults to today. Invalid values fall back to today.',
      type: 'Date | string | number',
    },
    {
      kind: 'Option',
      name: 'height',
      description:
        'Height of the view: "auto", any CSS length, or a number of pixels. Week rows share the height evenly.',
      type: 'string | number',
    },
    {
      kind: 'Callback',
      name: 'datesSet',
      description:
        'Called on initial render and whenever the visible range changes. The end date is exclusive.',
      type: '(payload: { start: Date; end: Date; activeMonth: Date }) => void',
    },
    {
      kind: 'Method',
      name: 'getDate',
      description: 'Returns a copy of the date the current month is anchored on.',
      type: '() => Date',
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
    if (values.height === '100%') host.style.height = '32rem';
    const log = doc.createElement('ol');
    log.setAttribute('aria-label', 'datesSet log');
    const view = new WarMonthView(host, {
      initialDate: String(values.initialDate) || undefined,
      height: String(values.height),
      datesSet: ({ start, end, activeMonth }) => {
        const item = doc.createElement('li');
        item.textContent = `datesSet: ${start.toDateString()} to ${end.toDateString()} (exclusive), month ${activeMonth.toDateString()}`;
        log.append(item);
      },
    });
    view.mount();
    target.append(host, log);
  },
} satisfies Example;