import { describe, expect, it, vi } from 'vitest';
import {
  createGoToLineMode,
  executeGoToLine,
  goToLineResults,
  isGoToLineInvalid,
  normalizeDigits,
  parseGoToLine,
  type GoToLineOptions,
} from './go-to-line.js';
import { PrefixModeRegistry } from './prefix-modes.js';

const base: GoToLineOptions = { lineCount: 500 };

describe('parseGoToLine', () => {
  const valid: [string, GoToLineOptions, { line: number; column?: number }][] =
    [
      ['120', base, { line: 120 }],
      ['120:8', base, { line: 120, column: 8 }],
      ['007', base, { line: 7 }],
      ['007:08', base, { line: 7, column: 8 }],
      [' 12 ', base, { line: 12 }],
      ['\u0663\u0660', base, { line: 30 }],
      ['\uFF11\uFF12\uFF10:\uFF15', base, { line: 120, column: 5 }],
      ['+10', { ...base, allowRelative: true, currentLine: 5 }, { line: 15 }],
      ['-3', { ...base, allowRelative: true, currentLine: 5 }, { line: 2 }],
      ['500', base, { line: 500 }],
    ];
  it.each(valid)('accepts %s', (input, options, target) => {
    const result = parseGoToLine(input, options);
    expect(result.status).toBe('valid');
    expect(result.target).toEqual(target);
  });

  const invalid: [string, GoToLineOptions, string, string][] = [
    ['999', base, 'range', 'Line out of range (1–500)'],
    ['501', base, 'range', 'Line out of range (1–500)'],
    ['0', base, 'range', 'Line out of range (1–500)'],
    ['99999999999999999999', base, 'range', 'Line out of range (1–500)'],
    ['-5', base, 'relative-disabled', 'Relative lines are off'],
    ['+10', base, 'relative-disabled', 'Relative lines are off'],
    ['-10', { ...base, allowRelative: true, currentLine: 5 }, 'range', ''],
    ['abc', base, 'syntax', ''],
    ['12:', base, 'syntax', ''],
    ['1.5', base, 'syntax', ''],
    ['10:0', base, 'column', 'Column must be 1 or more'],
    ['10:3', { ...base, allowColumn: false }, 'column-disabled', ''],
  ];
  it.each(invalid)('rejects %s', (input, options, code, message) => {
    const result = parseGoToLine(input, options);
    expect(result.status).toBe('invalid');
    expect(result.code).toBe(code);
    expect(result.message).toContain(message);
    expect(result.target).toBeUndefined();
    expect(isGoToLineInvalid(result)).toBe(true);
  });

  it('describes the target in the preview label', () => {
    expect(parseGoToLine('120', base).message).toBe('Go to line 120');
    expect(parseGoToLine('120:8', base).message).toBe(
      'Go to line 120, column 8',
    );
  });

  it('shows a usage hint for an empty term without marking it invalid', () => {
    const result = parseGoToLine('', base);
    expect(result.status).toBe('empty');
    expect(result.message).toContain('1–500');
    expect(isGoToLineInvalid(result)).toBe(false);
  });
});

describe('normalizeDigits', () => {
  it('maps non-ASCII decimal digits to ASCII and leaves other text alone', () => {
    expect(normalizeDigits('\u0660\u0661\u0662\u0663\u0664')).toBe('01234');
    expect(normalizeDigits('\u06F5\u06F9')).toBe('59');
    expect(normalizeDigits('\uFF19:\u0669x')).toBe('9:9x');
    expect(normalizeDigits('12:3')).toBe('12:3');
  });
});

describe('go-to-line results and execution', () => {
  it('yields a single synthetic result for valid input only', () => {
    const results = goToLineResults(parseGoToLine('12:3', base));
    expect(results).toEqual([
      {
        id: 'go-to-line',
        label: 'Go to line 12, column 3',
        target: { line: 12, column: 3 },
      },
    ]);
    expect(goToLineResults(parseGoToLine('999', base))).toEqual([]);
    expect(goToLineResults(parseGoToLine('', base))).toEqual([]);
  });

  it('calls onGoToLine with integers for valid input', () => {
    const onGoToLine = vi.fn();
    expect(executeGoToLine(parseGoToLine('120:8', base), onGoToLine)).toBe(
      true,
    );
    expect(onGoToLine).toHaveBeenCalledWith({ line: 120, column: 8 });
    const [{ line, column }] = onGoToLine.mock.calls[0] as [
      { line: number; column: number },
    ];
    expect(Number.isInteger(line) && Number.isInteger(column)).toBe(true);
  });

  it('does not call onGoToLine without a column key when none was given', () => {
    const onGoToLine = vi.fn();
    executeGoToLine(parseGoToLine('7', base), onGoToLine);
    expect(onGoToLine).toHaveBeenCalledWith({ line: 7 });
  });

  it('blocks execution for invalid or empty input', () => {
    const onGoToLine = vi.fn();
    expect(executeGoToLine(parseGoToLine('999', base), onGoToLine)).toBe(false);
    expect(executeGoToLine(parseGoToLine('', base), onGoToLine)).toBe(false);
    expect(onGoToLine).not.toHaveBeenCalled();
  });
});

describe('createGoToLineMode', () => {
  it('works with the registry, skips min-length and reads live options', () => {
    const options: GoToLineOptions = { lineCount: 500 };
    const registry = new PrefixModeRegistry({
      modes: [createGoToLineMode(() => options)],
    });
    const found = registry.resolve(':120:8');
    expect(found.mode?.id).toBe('go-to-line');
    expect(found.term).toBe('120:8');
    if (!found.mode) throw new Error('missing mode');
    expect(registry.skipsMinLength(found.mode)).toBe(true);
    expect(registry.evaluate(found.mode, found.term).error).toBeUndefined();
    expect(registry.evaluate(found.mode, '999').error).toBe(
      'Line out of range (1–500)',
    );
    options.lineCount = 1000;
    expect(registry.evaluate(found.mode, '999').error).toBeUndefined();
  });
});