export interface WarGridChartCommand {
  readonly op: 'chart';
  readonly type: 'bar' | 'line' | 'pie';
  readonly x: string;
  readonly y: string;
}

/** Validates a suggested chart command against the known columns. */
export function validateChartCommand(
  c: Partial<WarGridChartCommand>,
  columns: readonly string[],
): string[] {
  const errors: string[] = [];
  if (c.op !== 'chart') errors.push('op must be chart');
  if (!c.type || !['bar', 'line', 'pie'].includes(c.type))
    errors.push('unknown chart type');
  if (!c.x || !columns.includes(c.x)) errors.push('unknown x column');
  if (!c.y || !columns.includes(c.y)) errors.push('unknown y column');
  return errors;
}

/** Decides whether a valid suggestion is applied now or waits for acceptance. */
export function chartSuggestionAction(
  valid: boolean,
  accepted: boolean,
  autoApply: boolean,
): 'apply' | 'wait' | 'drop' {
  if (!valid) return 'drop';
  return accepted || autoApply ? 'apply' : 'wait';
}
