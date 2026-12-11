import {
  deterministicRender,
  fiscal445Adapter,
  getRangeLength,
  registerCalendarAdapter,
  startOfDay,
  unregisterCalendarAdapter,
  validateAdapter,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';

const iso = (wall: number) => new Date(wall).toISOString().slice(0, 10);

export const batch15Demos: Record<string, Feature> = {
  'DATE-A13-F13': {
    title: 'Registering a custom calendar adapter',
    behaviour:
      'registerCalendarAdapter() adds a calendar by id, after validateAdapter() ran a conformance checklist on it. The sample 4-4-5 fiscal adapter is registered and active; switch back to gregory at any time.',
    props: { calendar: 'fiscal-445', defaultValue: '2024-03-15' },
    setup: (h) => {
      const adapter = fiscal445Adapter();
      registerCalendarAdapter(adapter);
      h.el.calendar = 'fiscal-445';
      h.button('Use fiscal-445', () => {
        h.el.calendar = 'fiscal-445';
      });
      h.button('Use gregory', () => {
        h.el.calendar = 'gregory';
      });
      h.button('Run conformance check', () => {
        const problems = validateAdapter(adapter);
        h.log(problems.length === 0 ? 'adapter passes' : problems.join('; '));
      });
      h.button('View adapter source', () => {
        h.log(adapter.fields.toString().slice(0, 160));
      });
      h.button('Unregister', () => {
        unregisterCalendarAdapter('fiscal-445');
        h.log('fiscal-445 unregistered');
      });
    },
  },
  'DATE-A13-F24': {
    title: 'Start-of-day resolution and skipped days',
    behaviour:
      'startOfDay() returns the first valid instant of a date. In zoned mode a day that never happened (Pacific/Apia, 2011-12-30) is disabled, and a midnight lost to DST starts the day later.',
    props: {
      valueMode: 'zoned',
      timeZone: 'Pacific/Apia',
      defaultValue: '2011-12-20',
    },
    setup: (h) => {
      const check = (zone: string, day: string) => {
        const s = startOfDay(Date.parse(`${day}T00:00:00Z`), zone);
        h.log(
          s.skipped
            ? `${zone} ${day}: skipped day`
            : `${zone} ${day}: starts ${new Date(s.wall!).toISOString().slice(11, 16)}${s.midnightShifted ? ' (midnight skipped)' : ''}`,
        );
      };
      h.button('Pacific/Apia 2011-12-30', () => {
        h.el.timeZone = 'Pacific/Apia';
        check('Pacific/Apia', '2011-12-30');
      });
      h.button('America/Santiago 2024-09-08', () => {
        h.el.timeZone = 'America/Santiago';
        check('America/Santiago', '2024-09-08');
      });
      h.button('America/Havana 2024-03-10', () => {
        h.el.timeZone = 'America/Havana';
        check('America/Havana', '2024-03-10');
      });
    },
  },
  'DATE-A13-F25': {
    title: 'Range selection across DST transitions',
    behaviour:
      'Ranges count calendar days, not 24-hour blocks. getRangeLength() reports 2 days for 2025-03-08 to 2025-03-10 in New York while the elapsed time is 47 hours.',
    props: {
      selection: 'range',
      valueMode: 'zoned',
      timeZone: 'America/New_York',
    },
    setup: (h) => {
      const report = () => {
        const r = h.el.rangeValue;
        if (!r?.start || !r.end) return h.log('pick a start and an end day');
        const len = getRangeLength(
          Date.parse(`${r.start}T00:00:00Z`),
          Date.parse(`${r.end}T00:00:00Z`),
          h.el.timeZone ?? 'UTC',
        );
        h.log(`${r.start}..${r.end}: ${len.days} days, ${len.hours} hours`);
      };
      h.el.rangeValue = { start: '2025-03-08', end: '2025-03-10' };
      h.el.addEventListener('war-range-change', report);
      h.button('Report length', report);
      h.button('Spring forward range', () => {
        h.el.rangeValue = { start: '2025-03-08', end: '2025-03-10' };
        report();
      });
      h.button('Fall back range', () => {
        h.el.rangeValue = { start: '2025-11-01', end: '2025-11-03' };
        report();
      });
    },
  },
  'DATE-A13-F26': {
    title: 'Deterministic server rendering and hydration across zones',
    behaviour:
      'An explicit zone and injected clock make the text depend only on instant, zone and locale. The server (UTC) and client (Pacific/Auckland) lines are rendered side by side; with the explicit zone they match the intended zone instead of drifting.',
    props: {
      valueMode: 'zoned',
      timeZone: 'Pacific/Auckland',
      mode: 'datetime',
      defaultValue: '2024-03-15T23:30',
    },
    setup: (h) => {
      const instant = Date.UTC(2024, 2, 15, 10, 30);
      const compare = (explicit: boolean) => {
        const server = deterministicRender(instant, 'UTC', 'en-US');
        const client = deterministicRender(
          instant,
          explicit ? 'UTC' : 'Pacific/Auckland',
          'en-US',
        );
        h.log(`server: ${server}`);
        h.log(`client: ${client}`);
        h.log(server === client ? 'match, no hydration mismatch' : 'MISMATCH');
      };
      h.button('Explicit zone', () => compare(true));
      h.button('Implicit runtime zone', () => compare(false));
      h.button('Day of Auckland start', () => {
        h.log(iso(startOfDay(Date.UTC(2024, 2, 16), 'Pacific/Auckland').wall!));
      });
    },
  },
};
