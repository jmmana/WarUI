import {
  deterministicRender,
  fiscal445Adapter,
  getRangeLength,
  registerCalendarAdapter,
  frameworkEventName,
  startOfDay,
  unregisterCalendarAdapter,
  useWarDateField,
  validateAdapter,
  warDatePickerAccessor,
  warDatePickerController,
} from '@warlockcode/warui';
import type { Harness } from './datetime-example.js';
import type { Feature } from './datetime-feature.js';

const metaLine = (h: Harness, m: unknown) => h.log(JSON.stringify(m));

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
  'DATE-A20-F24': {
    title: 'React adapter: controlled, uncontrolled and React Hook Form',
    behaviour:
      'warDatePickerController() returns the field and fieldState a React Hook Form Controller renders with. Picking, blurring and clearing update isTouched, isDirty and the error.',
    props: { required: true, defaultValue: '2024-03-15' },
    setup: (h) => {
      const c = warDatePickerController(h.el);
      c.binding.subscribe(() => metaLine(h, c.fieldState()));
      h.button('field.onChange(2024-04-01)', () =>
        c.field.onChange('2024-04-01'),
      );
      h.button('field.onBlur()', () => c.field.onBlur());
      h.button('Clear (required error)', () => {
        c.field.onChange(undefined);
        h.log(`value ${String(c.field.value)}`);
      });
    },
  },
  'DATE-A20-F25': {
    title: 'Angular adapter: ControlValueAccessor and validators',
    behaviour:
      'warDatePickerAccessor() implements writeValue, registerOnChange, registerOnTouched, setDisabledState and validate(), mapping required, min, max and badInput to Angular error keys.',
    props: { required: true, defaultValue: '2024-03-15' },
    setup: (h) => {
      const a = warDatePickerAccessor(h.el);
      a.registerOnChange((v) => h.log(`onChange ${String(v)}`));
      a.registerOnTouched(() => h.log('onTouched'));
      h.button('writeValue(2024-06-01)', () => {
        a.writeValue('2024-06-01');
        h.log(`validate ${JSON.stringify(a.validate())}`);
      });
      h.button('setDisabledState(true)', () => a.setDisabledState(true));
      h.button('setDisabledState(false)', () => a.setDisabledState(false));
      h.button('validate()', () =>
        h.log(`validate ${JSON.stringify(a.validate())}`),
      );
    },
  },
  'DATE-A20-F26': {
    title: 'Vue adapter: v-model and VeeValidate',
    behaviour:
      'useWarDateField() exposes value, meta (touched, dirty, valid), errorMessage, handleChange, handleBlur and resetField, shaped like VeeValidate useField.',
    props: { required: true, defaultValue: '2024-03-15' },
    setup: (h) => {
      const f = useWarDateField(h.el);
      f.binding.subscribe(() =>
        metaLine(h, { ...f.meta, error: f.errorMessage }),
      );
      h.button('handleChange(2024-07-04)', () => f.handleChange('2024-07-04'));
      h.button('handleBlur()', () => f.handleBlur());
      h.button('resetField()', () => {
        f.resetField();
        metaLine(h, f.meta);
      });
    },
  },
  'DATE-A21-F26': {
    title: 'Framework adapter event parity',
    behaviour:
      'Every picker event maps to one name per framework (onValueChange, on:war-value-change, valueChange). The scenario below picks a day and logs the same sequence under each framework tab name; contract tests verify the generated wrappers expose all of them.',
    props: { defaultValue: '2024-03-15' },
    setup: (h) => {
      const frameworks = ['html', 'react', 'vue', 'angular'] as const;
      const seen: string[] = [];
      for (const name of ['war-value-change', 'war-view-change']) {
        h.el.addEventListener(name, () => seen.push(name));
      }
      h.button('Run scenario', () => {
        seen.length = 0;
        h.el.value = '2024-03-20';
        h.el.dispatchEvent(
          new CustomEvent('war-view-change', { detail: { view: 'month' } }),
        );
        h.el.dispatchEvent(
          new CustomEvent('war-value-change', {
            detail: { value: '2024-03-20' },
          }),
        );
        for (const f of frameworks)
          h.log(
            `${f}: ${seen.map((e) => frameworkEventName(e, f)).join(' -> ')}`,
          );
      });
    },
  },
};
