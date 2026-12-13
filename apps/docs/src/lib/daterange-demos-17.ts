import type { Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  display: 'popup',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});

export const rangeDemos17: Record<string, Feature> = {
  'DATE-A17-F01': {
    title: 'Floating (plain) date ranges by default',
    behaviour:
      'Without a zone the range is a plain date pair that never shifts with the viewer.',
    props: range({}),
  },
  'DATE-A17-F02': {
    title: 'Zoned date-time ranges with an IANA time zone',
    behaviour:
      'With timeZone set, start and end carry the zone in the emitted value.',
    props: range({
      mode: 'datetime',
      timeZone: 'America/New_York',
      valueMode: 'zoned',
    }),
  },
  'DATE-A17-F03': {
    title: 'Choosing the value kind',
    behaviour: 'valueMode chooses plain, offset, utc or zoned output.',
    props: range({
      mode: 'datetime',
      timeZone: 'Europe/Madrid',
      valueMode: 'offset',
    }),
  },
  'DATE-A17-F04': {
    title: 'Separating the display time zone from the value time zone',
    behaviour:
      'The grid shows Tokyo while the value is written in London time.',
    props: range({
      mode: 'datetime',
      displayTimeZone: 'Asia/Tokyo',
      valueTimeZone: 'Europe/London',
      valueMode: 'offset',
    }),
  },
  'DATE-A17-F05': {
    title: 'Validating IANA zone identifiers and handling aliases',
    behaviour:
      'Unknown zones fall back per timeZoneFallback; aliases such as Asia/Calcutta map to Asia/Kolkata.',
    props: range({
      mode: 'datetime',
      timeZone: 'Asia/Calcutta',
      timeZoneFallback: 'UTC',
    }),
  },
  'DATE-A17-F06': {
    title: 'Inclusive or exclusive end convention',
    behaviour:
      'With exclusiveEnd the booking range (getBookingRange) ends the day after the last night.',
    props: range({
      exclusiveEnd: true,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A17-F07': {
    title: "Configurable 'today' resolution",
    behaviour:
      'todayTimeZone decides which calendar day is today (Pacific/Kiritimati is ahead of the viewer).',
    props: range({ open: true, todayTimeZone: 'Pacific/Kiritimati' }),
  },
  'DATE-A17-F08': {
    title: 'Injectable clock for deterministic behaviour',
    behaviour: 'The today marker follows the fixed demo clock, not Date.now.',
    props: range({ open: true }),
  },
  'DATE-A17-F09': {
    title: 'DST-safe calendar arithmetic',
    behaviour:
      'Ranges are built from calendar days, so a DST change never shifts the day count.',
    props: range({
      open: true,
      mode: 'datetime',
      timeZone: 'America/New_York',
      defaultRangeValue: { start: '2024-03-09', end: '2024-03-11' },
    }),
  },
  'DATE-A17-F10': {
    title: 'Handling non-existent local times (DST gaps)',
    behaviour:
      'gapPolicy="forward" moves 02:30 on 10 March in New York to 03:30.',
    props: range({
      mode: 'datetime',
      timeZone: 'America/New_York',
      gapPolicy: 'forward',
    }),
  },
  'DATE-A17-F11': {
    title: 'Handling ambiguous local times (DST overlaps)',
    behaviour:
      'overlapPolicy chooses the earlier or later 01:30 on 3 November.',
    props: range({
      mode: 'datetime',
      timeZone: 'America/New_York',
      overlapPolicy: 'earlier',
    }),
  },
  'DATE-A17-F12': {
    title: 'Range length: calendar days vs elapsed time',
    behaviour:
      'Across a DST change the calendar day count and the elapsed hours differ.',
    props: range({
      open: true,
      mode: 'datetime',
      timeZone: 'America/New_York',
      defaultRangeValue: { start: '2024-03-09', end: '2024-03-11' },
    }),
  },
  'DATE-A17-F13': {
    title: 'Serialization formats: UTC, offset and bracketed zone',
    behaviour:
      'valueMode utc writes Z, offset writes +hh:mm, zoned adds the bracketed zone.',
    props: range({
      mode: 'datetime',
      timeZone: 'Asia/Tokyo',
      valueMode: 'utc',
    }),
  },
  'DATE-A17-F14': {
    title: 'Parsing incoming values in mixed formats',
    behaviour:
      'Typed text and initial values in several ISO forms are normalised.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A17-F15': {
    title: 'Native form submission with configurable serialization',
    behaviour: 'startName and endName submit the two ISO days with the form.',
    props: range({
      startName: 'from',
      endName: 'to',
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A17-F16': {
    title: 'Day boundaries when midnight does not exist',
    behaviour:
      'In zones whose DST skips midnight, day start snaps to the first valid time.',
    props: range({
      mode: 'datetime',
      timeZone: 'America/Sao_Paulo',
      gapPolicy: 'forward',
    }),
  },
  'DATE-A17-F17': {
    title: 'Zone-aware preset ranges',
    behaviour: 'Presets such as This month resolve in the chosen zone.',
    props: range({
      open: true,
      mode: 'datetime',
      timeZone: 'Asia/Tokyo',
      presets: ['last:7:day', 'this:month'],
    }),
  },
  'DATE-A17-F18': {
    title: 'Min/max constraints with zone semantics',
    behaviour:
      'min and max are interpreted as calendar days in the picker zone.',
    props: range({
      open: true,
      min: '2024-03-05',
      max: '2024-03-25',
      todayTimeZone: 'Asia/Tokyo',
    }),
  },
  'DATE-A17-F19': {
    title: 'Changing the time zone at runtime',
    behaviour:
      'zoneChangePolicy keeps either the wall time or the instant when the zone changes.',
    props: range({
      mode: 'datetime',
      timeZone: 'Europe/London',
      showZoneSelector: true,
      zoneChangePolicy: 'keep-instant',
    }),
  },
  'DATE-A17-F20': {
    title: 'Showing offsets and zone labels',
    behaviour: 'The zone label and UTC offset are shown next to the value.',
    props: range({
      mode: 'datetime',
      timeZone: 'Asia/Kolkata',
      showTimeZoneLabel: true,
      zoneDisplay: 'offset',
    }),
  },
  'DATE-A17-F21': {
    title: 'Consistent server and client rendering',
    behaviour:
      'A fixed clock and zone render identically on server and client.',
    props: range({ open: true, timeZone: 'UTC', todayTimeZone: 'UTC' }),
  },
  'DATE-A17-F22': {
    title: 'Hydration strategies for client-only time information',
    behaviour:
      'Client-only time data is applied after first render; limit: no reconcile event.',
    props: range({ open: true, todayTimeZone: 'UTC' }),
  },
  'DATE-A17-F23': {
    title: 'Skipped and repeated calendar days (date-line changes)',
    behaviour:
      'Pacific/Apia skipped 30 December 2011; zone-aware days stay consistent.',
    props: range({ open: true, mode: 'datetime', timeZone: 'Pacific/Apia' }),
  },
  'DATE-A17-F24': {
    title: 'Screen reader announcements that include time zone information',
    behaviour:
      'With the zone label shown, announcements include the zone name.',
    props: range({
      mode: 'datetime',
      timeZone: 'Europe/Paris',
      showTimeZoneLabel: true,
      zoneDisplay: 'name',
    }),
  },
  'DATE-A17-F25': {
    title: 'Time zone data capability detection and fallback',
    behaviour: 'If the runtime lacks zone data, timeZoneFallback applies.',
    props: range({
      mode: 'datetime',
      timeZone: 'Mars/Olympus',
      timeZoneFallback: 'UTC',
    }),
  },
  'DATE-A17-F26': {
    title: 'Time zone conformance test harness in the docs',
    behaviour:
      'Docs harness is limited to this demo with zone selector for manual checks.',
    props: range({ mode: 'datetime', showZoneSelector: true, timeZone: 'UTC' }),
  },
};
