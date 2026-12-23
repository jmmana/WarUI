import { describe, expect, it } from 'vitest';
import {
  checkRangeNodes,
  checkRangeProperty,
  createRangeAnnouncementLog,
  createRangeChecklist,
  createRangeClock,
  createRangeEventTracer,
  createRangeMachine,
  isRangeRtlLocale,
  mirrorRangeKey,
  missingRangeRoles,
  parseRangeReproScript,
  parseRangeText,
  rangeDayLengthHours,
  rangeFixedFormat,
  rangeIrregularDays,
  rangeIsLeapYear,
  rangeKeyboardPath,
  rangeLocalMidnight,
  rangeMonthLength,
  rangePointerScript,
  rangeRenderMode,
  rangeReproScript,
  rangeSeededRandom,
  rangeStateMatrix,
  rangeTestId,
  rangeText,
  rangeZoneOffsetMinutes,
  runRangeCases,
  selectRangeDates,
  summarizeRangeMatrix,
  typeRangeText,
  withinRangeRenderBudget,
} from './exports.js';

describe('range test helpers', () => {
  it('builds test ids and a deterministic clock', () => {
    expect(rangeTestId('cell', '2026-01-01', 2)).toBe(
      'war-range-cell-2026-01-01-2',
    );
    const clock = createRangeClock('2026-01-01');
    expect(clock.today()).toBe('2026-01-01');
    clock.tick(86400000);
    expect(clock.today()).toBe('2026-01-02');
    expect(clock.now()).toBeGreaterThan(0);
  });

  it('selects dates and prints them', () => {
    const machine = createRangeMachine();
    const range = selectRangeDates(machine, '2026-01-01', '2026-01-03');
    expect(rangeText(range)).toBe('2026-01-01 to 2026-01-03');
    expect(rangeText({ start: '2026-01-01' })).toBe('2026-01-01');
    expect(rangeText({})).toBe('none');
  });

  it('reports the failing rows of a fixture table', () => {
    expect(
      runRangeCases(
        [
          { name: 'ok', input: 2, expected: 4 },
          { name: 'bad', input: 3, expected: 7 },
        ],
        (n) => n * 2,
      ),
    ).toEqual(['bad']);
  });

  it('formats without depending on the host', () => {
    expect(rangeFixedFormat('2026-02-01')).toContain('2026');
    expect(rangeFixedFormat('2026-02-01', 'es', 'UTC')).toContain('2026');
  });

  it('follows a keyboard path and a pointer script', () => {
    expect(
      rangeKeyboardPath('2026-01-10', ['ArrowRight', 'ArrowDown']),
    ).toEqual(['2026-01-10', '2026-01-11', '2026-01-18']);
    const machine = createRangeMachine();
    const steps = rangePointerScript(machine, [
      ['click', '2026-01-01'],
      ['hover', '2026-01-05'],
      ['click', '2026-01-05'],
    ]);
    expect(steps[1]).toEqual({ start: '2026-01-01', end: '2026-01-05' });
    expect(steps[2]).toEqual({ start: '2026-01-01', end: '2026-01-05' });
  });
});

describe('range accessibility and modes', () => {
  it('flags unlabeled cells and positive tab indexes', () => {
    expect(
      checkRangeNodes([
        { role: 'gridcell' },
        { role: 'button' },
        { role: 'gridcell', label: 'ok', tabindex: 2 },
      ]),
    ).toEqual([
      'cell 0: no label',
      'button 1: no name',
      'node 2: positive tabindex',
    ]);
    expect(missingRangeRoles(['grid', 'dialog'], ['grid'])).toEqual(['dialog']);
  });

  it('builds a state matrix and render modes', () => {
    expect(rangeStateMatrix({ a: ['1', '2'], b: ['x'] })).toHaveLength(2);
    expect(
      rangeRenderMode({ reducedMotion: true, forcedColors: true }),
    ).toEqual({
      animations: false,
      transitionMs: 0,
      rangeIndicator: 'outline',
    });
    expect(
      rangeRenderMode({ reducedMotion: false, forcedColors: false })
        .transitionMs,
    ).toBe(150);
  });

  it('types text through an injected scheduler', () => {
    const values: string[] = [];
    const queue: [() => void, number][] = [];
    typeRangeText(
      (v) => values.push(v),
      'ab',
      (cb, ms) => queue.push([cb, ms]),
    );
    queue.forEach(([cb]) => cb());
    expect(values).toEqual(['a', 'ab']);
    expect(queue.map(([, ms]) => ms)).toEqual([10, 20]);
  });

  it('parses typed ranges in several forms', () => {
    const expected = { start: '2026-01-01', end: '2026-01-05' };
    expect(parseRangeText('2026-01-01 to 2026-01-05')).toEqual(expected);
    expect(parseRangeText('2026-01-05 - 2026-01-01')).toEqual(expected);
    expect(parseRangeText('2026-01-01 // 2026-01-05')).toEqual(expected);
    expect(parseRangeText('nonsense')).toBeUndefined();
    expect(parseRangeText('2026-13-01 to 2026-01-05')).toBeUndefined();
  });

  it('mirrors keys for right to left locales', () => {
    expect(isRangeRtlLocale('ar-EG')).toBe(true);
    expect(isRangeRtlLocale('en')).toBe(false);
    expect(mirrorRangeKey('ArrowLeft', true)).toBe('ArrowRight');
    expect(mirrorRangeKey('ArrowRight', true)).toBe('ArrowLeft');
    expect(mirrorRangeKey('ArrowUp', true)).toBe('ArrowUp');
    expect(mirrorRangeKey('ArrowLeft', false)).toBe('ArrowLeft');
  });
});

describe('range time zones and calendar facts', () => {
  it('finds zone offsets and day lengths', () => {
    expect(rangeZoneOffsetMinutes('UTC', 0)).toBe(0);
    expect(rangeZoneOffsetMinutes('Asia/Tokyo', 0)).toBe(540);
    expect(rangeLocalMidnight('UTC', '2026-01-02')).toBe(Date.UTC(2026, 0, 2));
    expect(rangeDayLengthHours('UTC', '2026-01-02')).toBe(24);
    expect(rangeDayLengthHours('America/New_York', '2026-03-08')).toBe(23);
    expect(rangeIrregularDays('America/New_York', '2026-03-01')).toEqual([
      { date: '2026-03-08', hours: 23 },
    ]);
    expect(rangeIrregularDays('UTC', '2026-03-01')).toEqual([]);
  });

  it('knows leap years and month lengths', () => {
    expect(rangeIsLeapYear(2024)).toBe(true);
    expect(rangeIsLeapYear(1900)).toBe(false);
    expect(rangeIsLeapYear(2000)).toBe(true);
    expect(rangeMonthLength(2024, 2)).toBe(29);
    expect(rangeMonthLength(2026, 4)).toBe(30);
  });
});

describe('range logs and properties', () => {
  it('logs announcements and a checklist', () => {
    const log = createRangeAnnouncementLog();
    log.announce('one');
    log.announce('two');
    expect(log.last()).toBe('two');
    const list = createRangeChecklist(['a', 'b']);
    list.toggle(0);
    list.toggle(1);
    list.toggle(1);
    expect(list.progress()).toBe('1/2');
    expect(list.markdown()).toBe('- [x] a\n- [ ] b');
  });

  it('summarizes browsers and traces events', () => {
    expect(
      summarizeRangeMatrix([
        { browser: 'a', passed: true },
        { browser: 'a', passed: false },
        { browser: 'b', passed: true },
      ]),
    ).toEqual({ a: '1/2', b: '1/1' });
    const tracer = createRangeEventTracer(['change']);
    tracer.record('change', { start: '2026-01-01', end: '2026-01-02' });
    tracer.record('other', {});
    tracer.record('change', { start: '2026-01-03', end: '2026-01-02' });
    expect(tracer.problems).toEqual([
      'unknown event other',
      'change: reversed range',
    ]);
  });

  it('checks properties with a seed and replays scripts', () => {
    expect(rangeSeededRandom(5)()).toBe(rangeSeededRandom(5)());
    expect(checkRangeProperty(1, 10, (rand) => rand() < 2)).toEqual({
      ok: true,
    });
    expect(checkRangeProperty(1, 10, () => false)).toEqual({
      ok: false,
      failedAt: 0,
    });
    expect(withinRangeRenderBudget(3, 3)).toBe(true);
    expect(withinRangeRenderBudget(4, 3)).toBe(false);
    const script = rangeReproScript([
      ['click', '2026-01-01'],
      ['key', 'ArrowRight'],
    ]);
    expect(parseRangeReproScript(`${script}\nbogus x`)).toEqual([
      ['click', '2026-01-01'],
      ['key', 'ArrowRight'],
    ]);
  });
});
