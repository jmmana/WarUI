import {
  createDateColumn,
  createGrid,
  type DateStyle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const at = createDateColumn({ type: 'datetime', timeZone: 'Asia/Tokyo', dateFormat: 'short' });
const day = createDateColumn({ type: 'date' });
at.renderCell(cell, '2024-03-10T06:30:00Z');`;

const events = [
  { event: 'Deploy', at: '2024-03-10T06:30:00Z', day: '2024-03-10' },
  { event: 'Backup', at: '2024-03-09T23:45:00Z', day: '2024-03-09' },
  { event: 'Alert', at: '2024-03-10T18:05:00Z', day: '2024-03-10' },
  { event: 'Corrupt', at: 'not-a-date', day: '2024-02-30' },
];

export default {
  featureId: 'GRID-A07-F06',
  title: 'Date and date-time column types',
  description:
    'View server events logged in UTC in another time zone, with optional relative time.',
  expectedBehavior:
    'Changing the time zone shifts the displayed times while the sort order stays the same. Date-only values never shift day. Invalid dates sort last.',
  controls: [
    {
      name: 'timeZone',
      label: 'Time zone',
      type: 'select',
      default: 'UTC',
      options: [
        { label: 'UTC', value: 'UTC' },
        { label: 'Asia/Tokyo', value: 'Asia/Tokyo' },
        { label: 'America/New_York', value: 'America/New_York' },
        { label: 'Browser', value: 'browser' },
      ],
    },
    {
      name: 'dateStyle',
      label: 'Date style',
      type: 'select',
      default: 'short',
      options: [
        { label: 'Short', value: 'short' },
        { label: 'Medium', value: 'medium' },
        { label: 'Long', value: 'long' },
      ],
    },
    {
      name: 'relative',
      label: 'Show relative time',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en-US',
      options: [
        { label: 'English (US)', value: 'en-US' },
        { label: 'Japanese', value: 'ja-JP' },
        { label: 'German', value: 'de-DE' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createDateColumn',
      description: 'Creates the date or datetime column behaviour.',
    },
    {
      kind: 'Property',
      name: 'timeZone',
      type: 'string',
      description: 'IANA zone, UTC or browser.',
    },
    {
      kind: 'Property',
      name: 'inputFormat',
      type: "'utc' | 'local'",
      description: 'How strings without an offset are read.',
    },
    {
      kind: 'Property',
      name: 'relativeTime',
      type: 'boolean',
      description: 'Humanized text with the absolute time as tooltip.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const common = {
      locale: String(values.locale),
      dateFormat: values.dateStyle as DateStyle,
      timeZone: String(values.timeZone),
      relativeTime: values.relative === true,
    };
    const at = createDateColumn({ ...common, type: 'datetime' });
    const day = createDateColumn({ ...common, type: 'date' });
    const sorted = at.sort(events, (r) => r.at);
    const rows = [
      ...sorted,
      ...Array.from({ length: 496 }, (_, i) => ({
        event: `Job ${i + 5}`,
        at: new Date(Date.UTC(2024, 2, 11, 0, i * 7)).toISOString(),
        day: new Date(Date.UTC(2024, 2, 11, 0, i * 7))
          .toISOString()
          .slice(0, 10),
      })),
    ];
    const grid = createGrid<(typeof events)[number]>({
      batching: 'sync',
      rows,
      columns: [
        { id: 'event', field: 'event', header: 'Event', width: 160 },
        { id: 'at', field: 'at', header: 'Time', width: 260 },
        { id: 'day', field: 'day', header: 'Day', width: 200 },
      ],
      getRowId: (row) => row.event,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Event log',
      selection: 'none',
      renderCell: (cell, _row, columnId, value) => {
        if (columnId === 'at') at.renderCell(cell, value as string);
        else if (columnId === 'day') day.renderCell(cell, value as string);
        else return false;
      },
    });
    const stop = at.startAutoRefresh();
    const stopDay = day.startAutoRefresh();
    const observer = new MutationObserver(() => {
      if (!demo.root.isConnected) {
        stop();
        stopDay();
        observer.disconnect();
      }
    });
    observer.observe(target, { childList: true });
  },
} satisfies Example;
