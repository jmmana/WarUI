import { describe, expect, it, vi } from 'vitest';
import {
  type DateTimeCallbacks,
  type DateTimeConfig,
  type ValueChange,
  DateTimeModel,
  createTemporalAdapter,
  nativeDateAdapter,
  registerAdapter,
  registeredAdapterNames,
  resolveAdapter,
  runAdapterConformance,
  setDefaultAdapter,
  wallToInstant,
} from './index.js';

function make(config: DateTimeConfig = {}, extra: DateTimeCallbacks = {}) {
  const changes: ValueChange[] = [];
  const inputs: ValueChange[] = [];
  const warnings: string[] = [];
  const model = new DateTimeModel(
    { timeZone: 'UTC', ...config },
    {
      onValueChange: (c) => changes.push(c),
      onValueInput: (c) => inputs.push(c),
      onWarn: (m) => warnings.push(m),
      ...extra,
    },
  );
  return { model, changes, inputs, warnings };
}

const T = Date.UTC(2024, 2, 15, 10, 30, 0, 0);

describe('uncontrolled and controlled modes', () => {
  it('starts from the normalized defaultValue and null without it', () => {
    expect(make({ defaultValue: new Date(T) }).model.ms).toBe(T);
    expect(make().model.ms).toBeNull();
  });

  it('ignores defaultValue changes after construction', () => {
    const { model } = make({ defaultValue: new Date(T) });
    model.update({ defaultValue: new Date(0) });
    expect(model.ms).toBe(T);
  });

  it('emits valueChange on each user selection', () => {
    const { model, changes } = make();
    model.input(T);
    model.input(T + 60_000);
    expect(changes.map((c) => c.source)).toEqual(['selection', 'selection']);
    expect(model.ms).toBe(T + 60_000);
  });

  it('controlled: shows the prop, emits requests, never mutates by itself', () => {
    const { model, changes } = make({ value: new Date(T) });
    model.input(T + 1000);
    expect(changes).toHaveLength(1);
    expect(model.ms).toBe(T);
    model.update({ value: new Date(T + 1000) });
    expect(model.ms).toBe(T + 1000);
    expect(changes).toHaveLength(1);
  });

  it('treats value=null as controlled-empty', () => {
    const { model } = make({ value: null });
    expect(model.controlled).toBe(true);
    model.input(T);
    expect(model.ms).toBeNull();
  });

  it('warns once per direction of a controlled/uncontrolled switch and adopts controlled', () => {
    const { model, warnings } = make();
    model.update({ value: new Date(T) });
    model.update({ value: new Date(T + 1) });
    expect(model.controlled).toBe(true);
    model.update({ value: undefined });
    model.update({ value: undefined });
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toContain('uncontrolled to controlled');
    expect(warnings[0]).toContain('Fix:');
  });

  it('adds the component id to warnings and stays silent in production or when disabled', () => {
    const a = make({ id: 'dtp-1' });
    a.model.update({ value: new Date(T) });
    expect(a.warnings[0]).toContain('[dtp-1]');
    const b = make({ devWarnings: false });
    b.model.update({ value: new Date(T) });
    expect(b.warnings).toHaveLength(0);
    vi.stubEnv('NODE_ENV', 'production');
    const c = make();
    c.model.update({ value: new Date(T) });
    expect(c.warnings).toHaveLength(0);
    vi.unstubAllEnvs();
  });
});

describe('value types', () => {
  it('emits new Date instances and never mutates input', () => {
    const incoming = new Date(T);
    const { model, changes } = make({ value: incoming, valueType: 'date' });
    model.input(T + 1);
    expect(changes[0]?.value).toBeInstanceOf(Date);
    expect(changes[0]?.value).not.toBe(incoming);
    expect(incoming.getTime()).toBe(T);
    expect(make({ value: new Date('x') }).model.invalid?.reason).toBe(
      'unparseable',
    );
  });

  it('parses and emits ISO strings strictly', () => {
    const { model, changes } = make({
      valueType: 'iso',
      isoPrecision: 'second',
    });
    model.setValue('2024-03-15T10:30:00Z');
    expect(changes[0]?.value).toBe('2024-03-15T10:30:00Z');
    expect(model.setValue('03/15/2024')).toBe(false);
    expect(model.invalid?.reason).toBe('unparseable');
    model.setValue('2024-02-30');
    expect(model.invalid?.reason).toBe('impossible-date');
    expect(model.value).toBe('2024-03-15T10:30:00Z');
  });

  it('honours offsets and the iso format options', () => {
    const { model } = make({
      valueType: 'iso',
      defaultValue: '2024-03-15T10:30:00+02:00',
    });
    expect(model.ms).toBe(Date.UTC(2024, 2, 15, 8, 30));
    model.update({ isoFormat: 'date' });
    expect(model.value).toBe('2024-03-15');
    model.update({
      isoFormat: 'offset',
      timeZone: 'Asia/Kolkata',
      isoPrecision: 'minute',
    });
    expect(model.value).toBe('2024-03-15T14:00+05:30');
    model.update({ isoFormat: 'local' });
    expect(model.value).toBe('2024-03-15T14:00');
  });

  it('supports epoch ms and seconds including negatives', () => {
    const ms = make({ valueType: 'epoch', defaultValue: -86_400_000 });
    expect(ms.model.ms).toBe(-86_400_000);
    const s = make({ valueType: 'epoch', epochUnit: 's' });
    s.model.input(1_700_000_000_999);
    expect(s.changes[0]?.value).toBe(1_700_000_000);
    expect(Number.isInteger(s.changes[0]?.value)).toBe(true);
    for (const bad of [Number.NaN, Infinity, '12']) {
      expect(
        make({ valueType: 'epoch', value: bad }).model.invalid,
      ).toBeDefined();
    }
  });

  it('resolves auto type on the first value and never changes it', () => {
    const resolved: string[] = [];
    const { model, changes } = make(
      {},
      { onValueTypeResolved: (t) => resolved.push(t) },
    );
    model.input(T);
    expect(changes[0]?.value).toBeInstanceOf(Date);
    expect(model.resolvedValueType).toBeUndefined();
    model.setValue('2024-01-01T00:00:00Z');
    expect(resolved).toEqual(['iso']);
    model.setValue(0);
    expect(model.resolvedValueType).toBe('iso');
    expect(make({ valueType: 'epoch' }).model.resolvedValueType).toBe('epoch');
  });

  it('emitAs decouples input and output types and round-trips the instant', () => {
    const { model, changes } = make({
      valueType: 'iso',
      defaultValue: '2024-03-15T10:30:00.000Z',
      emitAs: 'epoch',
    });
    model.input(T + 5000);
    expect(changes[0]?.value).toBe(T + 5000);
    const back = make({ value: changes[0]?.value, valueType: 'epoch' });
    expect(back.model.ms).toBe(T + 5000);
    const warn = make({ emitAs: 'adapter' });
    expect(warn.warnings[0]).toContain('needs an adapter');
    expect(make({ valueType: 'iso', emitAs: 'mirror' }).model.emitType).toBe(
      'iso',
    );
  });

  it('plain date and plain time ignore the time zone', () => {
    const date = make({
      valueType: 'plain-date',
      timeZone: 'Pacific/Auckland',
      defaultValue: '2024-03-15',
    });
    expect(date.model.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    date.model.update({ timeZone: 'America/Los_Angeles' });
    expect(date.model.value).toBe('2024-03-15');
    const time = make({
      valueType: 'plain-time',
      defaultValue: '09:05:07.123',
      isoPrecision: 'millisecond',
    });
    expect(time.model.value).toBe('09:05:07.123');
    time.model.update({ isoPrecision: 'minute' });
    expect(time.model.value).toBe('09:05');
    const asDate = make({
      valueType: 'plain-date',
      emitAs: 'date',
      defaultValue: '2024-03-15',
    });
    const out = asDate.model.value as Date;
    expect([
      out.getFullYear(),
      out.getMonth(),
      out.getDate(),
      out.getHours(),
    ]).toEqual([2024, 2, 15, 0]);
  });
});

describe('empty values', () => {
  it('clear emits emptyValue exactly once', () => {
    const { model, changes } = make({
      defaultValue: new Date(T),
      emptyValue: null,
    });
    expect(model.clear()).toBe(true);
    expect(model.clear()).toBe(false);
    expect(changes).toHaveLength(1);
    expect(changes[0]?.value).toBeNull();
    expect(
      make({ defaultValue: new Date(T), emptyValue: undefined }).model.clear(),
    ).toBe(true);
  });

  it('normalizes an empty string with a warning and never emits invalid values', () => {
    const { model, warnings } = make({ value: '', valueType: 'iso' });
    expect(model.isEmpty).toBe(true);
    expect(warnings[0]).toContain('empty string');
    expect(model.value).toBeNull();
  });
});

describe('commit workflow', () => {
  it('explicit commit: valueInput per intermediate value, valueChange only on commit', () => {
    const { model, changes, inputs } = make({ commitOn: 'explicit' });
    model.input(T);
    model.input(T + 1000);
    expect(inputs).toHaveLength(2);
    expect(changes).toHaveLength(0);
    expect(model.commit()).toBe(true);
    expect(changes).toHaveLength(1);
    expect(model.commit()).toBe(false);
  });

  it('revert drops edits without valueChange', () => {
    const { model, changes } = make({
      commitOn: 'explicit',
      defaultValue: new Date(T),
    });
    model.input(T + 60_000);
    model.revert();
    expect(model.displayMs).toBe(T);
    expect(changes).toHaveLength(0);
  });

  it('suppresses equal emissions at the configured granularity', () => {
    const { model, changes } = make({ defaultValue: new Date(T) });
    model.input(T);
    expect(changes).toHaveLength(0);
    model.update({ equalityGranularity: 'minute' });
    model.input(T + 30_000);
    expect(changes).toHaveLength(0);
    model.update({ isEqual: () => false });
    model.input(T + 30_000);
    expect(changes).toHaveLength(1);
  });

  it('reports source and previousValue in the same type', () => {
    const { model, changes } = make({
      valueType: 'iso',
      defaultValue: '2024-03-15T10:30:00.000Z',
    });
    model.input(T + 1000, { source: 'typing' });
    model.clear();
    expect(changes[0]).toMatchObject({
      source: 'typing',
      previousValue: '2024-03-15T10:30:00.000Z',
    });
    expect(changes[1]).toMatchObject({
      source: 'clear',
      previousValue: '2024-03-15T10:30:01.000Z',
      value: null,
    });
  });
});

describe('normalization', () => {
  it('truncates and rounds half up to precision and step', () => {
    const t = make({ precision: 'minute', minuteStep: 15 });
    t.model.input(Date.UTC(2024, 0, 1, 10, 29, 59));
    expect(t.model.ms).toBe(Date.UTC(2024, 0, 1, 10, 15));
    const r = make({
      precision: 'minute',
      minuteStep: 15,
      precisionMode: 'round',
    });
    r.model.input(Date.UTC(2024, 0, 1, 10, 7, 30));
    expect(r.model.ms).toBe(Date.UTC(2024, 0, 1, 10, 15));
    r.model.input(Date.UTC(2024, 0, 1, 10, 7, 29));
    expect(r.model.ms).toBe(Date.UTC(2024, 0, 1, 10, 0));
  });

  it('does not normalize a controlled value unless normalizeOnReceive, which emits once', () => {
    const raw = new Date(Date.UTC(2024, 0, 1, 10, 7, 59));
    const a = make({ value: raw, precision: 'minute' });
    expect(a.changes).toHaveLength(0);
    expect(a.model.ms).toBe(raw.getTime());
    const b = make({
      value: raw,
      precision: 'minute',
      normalizeOnReceive: true,
    });
    expect(b.changes).toHaveLength(1);
    expect(b.changes[0]?.source).toBe('normalization');
  });

  it('clamps or rejects out-of-range commits and reports the violation', () => {
    const violations: unknown[] = [];
    const min = Date.UTC(2024, 0, 1);
    const max = Date.UTC(2024, 0, 31);
    const clamp = make(
      { min: new Date(min), max: new Date(max) },
      { onRangeViolation: (v) => violations.push(v) },
    );
    clamp.model.input(max + 86_400_000);
    expect(clamp.model.ms).toBe(max);
    expect(violations[0]).toMatchObject({ bound: 'max', policy: 'clamp' });
    const reject = make(
      { min: new Date(min), outOfRange: 'reject' },
      { onInvalid: (d) => violations.push(d) },
    );
    expect(reject.model.input(min - 1)).toBe(false);
    expect(reject.model.ms).toBeNull();
    expect(reject.model.validity.badInput).toBe(true);
    expect(violations.at(-1)).toMatchObject({ reason: 'out-of-range' });
  });

  it('flags controlled out-of-range values without changing them; clamping emits once', () => {
    const min = Date.UTC(2024, 0, 1);
    const a = make({ value: new Date(min - 1000), min: new Date(min) });
    expect(a.model.ms).toBe(min - 1000);
    expect(a.model.validity.rangeUnderflow).toBe(true);
    expect(a.changes).toHaveLength(0);
    const b = make({
      value: new Date(min - 1000),
      min: new Date(min),
      normalizeOnReceive: true,
    });
    expect(b.changes).toHaveLength(1);
  });

  it('ignores constraints and reports an error when min is after max', () => {
    const { model, warnings } = make({
      min: new Date(T + 1),
      max: new Date(T),
    });
    model.input(T - 10_000_000);
    expect(model.ms).toBe(T - 10_000_000);
    expect(warnings[0]).toContain('min is greater than max');
  });
});

describe('invalid input', () => {
  it('keeps raw text until a valid commit and reports reasons', () => {
    const invalid: string[] = [];
    const { model } = make({}, { onInvalid: (d) => invalid.push(d.reason) });
    model.inputInvalid('31/31/9999', 'unparseable');
    expect(model.inputText).toBe('31/31/9999');
    expect(model.validity.badInput).toBe(true);
    model.input(T);
    expect(model.validity.badInput).toBe(false);
    expect(invalid).toEqual(['unparseable']);
  });
});

describe('time zones and DST', () => {
  it('converts wall time in the zone to the instant and never emits on zone change', () => {
    const { model, changes } = make({ timeZone: 'America/New_York' });
    model.selectDate({ year: 2024, month: 1, day: 15 });
    expect(model.ms).toBe(Date.UTC(2024, 0, 15, 5));
    model.update({ timeZone: 'Asia/Tokyo' });
    expect(changes).toHaveLength(1);
    expect(model.ms).toBe(Date.UTC(2024, 0, 15, 5));
  });

  it('moves a nonexistent time forward and picks the earlier or later of a repeated time', () => {
    const gap = wallToInstant(Date.UTC(2024, 2, 10, 2, 30), 'America/New_York');
    expect(gap).toBe(Date.UTC(2024, 2, 10, 7, 30));
    const wall = Date.UTC(2024, 10, 3, 1, 30);
    expect(wallToInstant(wall, 'America/New_York')).toBe(
      Date.UTC(2024, 10, 3, 5, 30),
    );
    expect(wallToInstant(wall, 'America/New_York', 'later')).toBe(
      Date.UTC(2024, 10, 3, 6, 30),
    );
  });
});

describe('date selection helpers', () => {
  it('applies defaultTime only without an earlier time or when preservation is off', () => {
    const a = make({ defaultTime: '09:30' });
    a.model.selectDate({ year: 2024, month: 5, day: 1 });
    expect(a.model.ms).toBe(Date.UTC(2024, 4, 1, 9, 30));
    a.model.input(Date.UTC(2024, 4, 1, 15, 45));
    a.model.selectDate({ year: 2024, month: 5, day: 2 });
    expect(a.model.ms).toBe(Date.UTC(2024, 4, 2, 15, 45));
    a.model.update({ preserveTimeOnDateChange: false });
    a.model.selectDate({ year: 2024, month: 5, day: 3 });
    expect(a.model.ms).toBe(Date.UTC(2024, 4, 3, 9, 30));
    const bad = make({ defaultTime: '25:99' });
    bad.model.selectDate({ year: 2024, month: 5, day: 1 });
    expect(bad.model.ms).toBe(Date.UTC(2024, 4, 1));
    expect(bad.warnings[0]).toContain('defaultTime');
    const step = make({
      defaultTime: '09:37',
      precision: 'minute',
      minuteStep: 15,
    });
    step.model.selectDate({ year: 2024, month: 5, day: 1 });
    expect(step.model.ms).toBe(Date.UTC(2024, 4, 1, 9, 30));
  });

  it('completes partial entries from the reference date, then from the current value', () => {
    const ref = Date.UTC(2020, 5, 1, 8);
    const { model } = make({ referenceDate: ref });
    expect(model.completeParts({ hour: 14, minute: 5 })).toBe(
      Date.UTC(2020, 5, 1, 14, 5, 0, 0),
    );
    model.input(Date.UTC(2024, 0, 1, 1));
    expect(model.completeParts({ hour: 14 })).toBe(
      Date.UTC(2024, 0, 1, 14, 0, 0, 0),
    );
    const now = make({ now: () => Date.UTC(2030, 0, 1, 0) });
    expect(now.model.completeParts({ hour: 3 })).toBe(Date.UTC(2030, 0, 1, 3));
  });
});

describe('imperative api, forms and external updates', () => {
  it('setValue requests only in controlled mode; silent suppresses events', () => {
    const c = make({ value: new Date(T) });
    c.model.setValue(new Date(T + 1000));
    expect(c.changes).toHaveLength(1);
    expect(c.model.ms).toBe(T);
    expect(c.warnings[0]).toContain('only requests');
    const u = make();
    u.model.setValue(new Date(T), { silent: true });
    expect(u.model.ms).toBe(T);
    expect(u.changes).toHaveLength(0);
    u.model.setValue(new Date(T + 1), { commit: false });
    expect(u.model.getValue()).toEqual(new Date(T));
    expect(u.model.displayMs).toBe(T + 1);
  });

  it('reset restores defaultValue, or requests a reset when controlled', () => {
    const u = make({ defaultValue: new Date(T) });
    u.model.input(T + 5000);
    u.model.reset();
    expect(u.model.ms).toBe(T);
    expect(u.changes.at(-1)?.source).toBe('reset');
    const onResetRequest = vi.fn();
    make({ value: new Date(T) }, { onResetRequest }).model.reset();
    const c = make({ value: new Date(T) }, { onResetRequest });
    c.model.reset();
    expect(onResetRequest).toHaveBeenCalledTimes(2);
  });

  it('validity covers required, bad input and range', () => {
    const { model } = make({ required: true });
    expect(model.validity.valueMissing).toBe(true);
    model.input(T);
    expect(model.validity.valid).toBe(true);
  });

  it('applies each external update policy deterministically without emitting', () => {
    const conflicts: unknown[] = [];
    const run = (policy: 'overwrite' | 'defer' | 'ignore') => {
      const r = make(
        {
          value: new Date(T),
          commitOn: 'explicit',
          externalUpdatePolicy: policy,
        },
        { onExternalUpdateConflict: (c) => conflicts.push(c) },
      );
      r.model.input(T + 60_000);
      r.model.update({ value: new Date(T + 1) });
      return r;
    };
    const overwrite = run('overwrite');
    expect(overwrite.model.displayMs).toBe(T + 1);
    expect(overwrite.changes).toHaveLength(0);
    const ignore = run('ignore');
    expect(ignore.model.displayMs).toBe(T + 60_000);
    const defer = run('defer');
    expect(defer.model.displayMs).toBe(T + 60_000);
    defer.model.revert();
    expect(defer.model.ms).toBe(T + 1);
    expect(conflicts[0]).toMatchObject({
      policy: 'overwrite',
      incoming: new Date(T + 1),
    });
    expect(conflicts[0]).toHaveProperty('pendingValue');
  });
});

describe('adapters and hooks', () => {
  const fake = {
    name: 'fake',
    isValid: (v: unknown): v is { t: number } =>
      typeof v === 'object' && v !== null && 't' in v,
    toInstant: (v: { t: number }) => v.t,
    fromInstant: (t: number) => ({ t }),
  };

  it('validates, registers, selects and lists adapters', () => {
    expect(() => resolveAdapter({ name: 'x' } as never)).toThrow(
      /isValid, toInstant, fromInstant/,
    );
    registerAdapter(fake);
    expect(registeredAdapterNames()).toContain('fake');
    expect(() => resolveAdapter('nope')).toThrow(/Registered: native, .*fake/);
    expect(resolveAdapter('native')).toBe(nativeDateAdapter);
    const { model, changes } = make({ valueType: 'adapter', adapter: 'fake' });
    model.input(T);
    expect(changes[0]?.value).toEqual({ t: T });
    model.update({ adapter: nativeDateAdapter });
    expect(model.ms).toBe(T);
    setDefaultAdapter('fake');
    expect(
      make({ valueType: 'adapter', defaultValue: { t: 5 } }).model.ms,
    ).toBe(5);
    expect(
      make({
        valueType: 'adapter',
        adapter: nativeDateAdapter,
        defaultValue: new Date(7),
      }).model.ms,
    ).toBe(7);
    setDefaultAdapter(undefined);
  });

  it('runs the conformance suite', () => {
    expect(
      runAdapterConformance(nativeDateAdapter).every((r) => r.passed),
    ).toBe(true);
    expect(runAdapterConformance(fake).every((r) => r.passed)).toBe(true);
    const broken = { ...fake, fromInstant: () => ({ t: 1 }) };
    expect(runAdapterConformance(broken).some((r) => !r.passed)).toBe(true);
  });

  it('runs parse and serialize hooks and survives their errors', () => {
    const invalid: string[] = [];
    const { model, changes } = make(
      {
        parseValue: (raw) =>
          typeof raw === 'string' ? new Date(Number(raw.slice(1))) : raw,
        serializeValue: (v) => `@${(v as Date).getTime()}`,
      },
      { onInvalid: (d) => invalid.push(d.reason) },
    );
    model.setValue('@42');
    expect(model.ms).toBe(42);
    expect(changes[0]?.value).toBe('@42');
    const bad = make(
      {
        parseValue: () => {
          throw new Error('x');
        },
      },
      { onInvalid: (d) => invalid.push(d.reason) },
    );
    bad.model.setValue('whatever');
    expect(invalid).toContain('unparseable');
    expect(bad.model.isEmpty).toBe(true);
  });
});

describe('temporal adapter', () => {
  class Instant {
    constructor(readonly epochMilliseconds: number) {}
    static fromEpochMilliseconds(ms: number): Instant {
      return new Instant(ms);
    }
    toZonedDateTimeISO(zone: string): ZonedDateTime {
      return new ZonedDateTime(this.epochMilliseconds, zone);
    }
  }
  class ZonedDateTime {
    constructor(
      readonly epochMilliseconds: number,
      readonly zone: string,
    ) {}
    toPlainDateTime(): PlainDateTime {
      return new PlainDateTime(this.epochMilliseconds, this.zone);
    }
  }
  class PlainDateTime {
    constructor(
      private readonly ms: number,
      private readonly zone: string,
    ) {}
    toZonedDateTime(zone: string): ZonedDateTime {
      return new ZonedDateTime(this.ms, zone);
    }
  }
  const Temporal = { Instant, ZonedDateTime, PlainDateTime };

  it('emits the matching class for each temporalType and passes conformance', () => {
    for (const temporalType of [
      'Instant',
      'ZonedDateTime',
      'PlainDateTime',
    ] as const) {
      const adapter = createTemporalAdapter({ temporalType, Temporal });
      expect(runAdapterConformance(adapter).every((r) => r.passed)).toBe(true);
      const { model, changes } = make({ valueType: 'adapter', adapter });
      model.input(T);
      const ctor = { Instant, ZonedDateTime, PlainDateTime }[temporalType];
      expect(changes[0]?.value).toBeInstanceOf(ctor);
    }
  });

  it('raises a clear error when Temporal is unavailable', () => {
    expect(() => createTemporalAdapter({ temporalType: 'Instant' })).toThrow(
      /Temporal is not available.*polyfill/,
    );
  });
});

describe('period range values', () => {
  it('emits { start, end } and accepts it back', () => {
    const { model, changes } = make({
      valueType: 'iso',
      periodRange: (ms) => ({ start: ms, end: ms + 86_399_999 }),
    });
    model.input(T);
    expect(changes[0]?.value).toEqual({
      start: '2024-03-15T10:30:00.000Z',
      end: '2024-03-16T10:29:59.999Z',
    });
    model.update({
      value: {
        start: '2024-05-01T00:00:00.000Z',
        end: '2024-05-02T00:00:00.000Z',
      },
    });
    expect(model.ms).toBe(Date.UTC(2024, 4, 1));
  });
});
