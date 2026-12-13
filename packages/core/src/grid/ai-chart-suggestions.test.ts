import { describe, expect, it } from 'vitest';
import {
  chartSuggestionAction,
  validateChartCommand,
} from './ai-chart-suggestions.js';

describe('chart suggestions', () => {
  it('validates against columns', () => {
    expect(
      validateChartCommand({ op: 'chart', type: 'bar', x: 'a', y: 'b' }, [
        'a',
        'b',
      ]),
    ).toEqual([]);
    expect(
      validateChartCommand({ op: 'chart', type: 'bar', x: 'a', y: 'z' }, [
        'a',
        'b',
      ]),
    ).toEqual(['unknown y column']);
  });
  it('applies only after acceptance unless auto', () => {
    expect(chartSuggestionAction(true, false, false)).toBe('wait');
    expect(chartSuggestionAction(true, true, false)).toBe('apply');
    expect(chartSuggestionAction(true, false, true)).toBe('apply');
    expect(chartSuggestionAction(false, true, true)).toBe('drop');
  });
});
