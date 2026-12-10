import { describe, expect, it } from 'vitest';
import { createFunctionRegistry, evaluateFormula } from './sheet-functions.js';
import {
  formatSerial,
  fromSerial,
  registerDateFunctions,
  toSerial,
} from './sheet-date-functions.js';
import { SheetError } from './sheet-errors.js';

const registry = createFunctionRegistry();
registerDateFunctions(registry);
const now = new Date('2026-12-09T15:30:00Z');
const run = (f: string) =>
  evaluateFormula(f, registry, { cell: () => null, context: { now } });

describe('date functions', () => {
  it('converts serials', () => {
    expect(toSerial(new Date('2000-01-01T00:00:00Z'))).toBe(36526);
    expect(formatSerial(36526)).toBe('2000-01-01');
    expect(fromSerial(1.9).toISOString().slice(0, 10)).toBe('1899-12-31');
  });
  it('builds and splits dates', () => {
    expect(formatSerial(run('DATE(2026,14,5)') as number)).toBe('2027-02-05');
    expect(run('YEAR(DATE(2026,12,9))')).toBe(2026);
    expect(run('MONTH("2026-12-09")')).toBe(12);
    expect(run('DAY("2026-12-09")')).toBe(9);
    expect(run('WEEKDAY("2026-12-09")')).toBe(4);
    expect(run('WEEKDAY("2026-12-09",2)')).toBe(3);
  });
  it('moves by months with clamping', () => {
    expect(formatSerial(run('EDATE("2026-01-31",1)') as number)).toBe(
      '2026-02-28',
    );
    expect(formatSerial(run('EOMONTH("2026-02-10",0)') as number)).toBe(
      '2026-02-28',
    );
    expect(formatSerial(run('EOMONTH("2026-12-10",2)') as number)).toBe(
      '2027-02-28',
    );
    expect(run('DAYS("2026-12-25","2026-12-09")')).toBe(16);
  });
  it('marks TODAY and NOW volatile and uses the injected clock', () => {
    expect(registry.getFunctionInfo('TODAY')?.volatile).toBe(true);
    expect(registry.getFunctionInfo('DATE')?.volatile).toBeFalsy();
    expect(formatSerial(run('TODAY()') as number)).toBe('2026-12-09');
    expect((run('NOW()') as number) % 1).toBeCloseTo(15.5 / 24, 5);
    expect((run('YEAR("nope")') as SheetError).code).toBe('#VALUE!');
  });
});
