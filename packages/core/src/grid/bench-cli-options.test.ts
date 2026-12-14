import { describe, expect, it } from 'vitest';
import {
  benchCliExitCode,
  benchCliMetadata,
  parseBenchCli,
} from './bench-cli-options.js';

describe('bench cli', () => {
  it('parses flags with defaults', () => {
    expect(parseBenchCli([]).scenario).toBe('standard-10k-20');
    const o = parseBenchCli([
      '--scenario',
      'x',
      '--iterations',
      '5',
      '--headed',
      '--cpu-throttle',
      '4',
    ]);
    expect(o).toMatchObject({
      scenario: 'x',
      iterations: 5,
      headed: true,
      cpuThrottle: 4,
    });
  });
  it('records metadata and no telemetry', () => {
    expect(benchCliMetadata(parseBenchCli([]), '120.0')).toMatchObject({
      mode: 'headless',
      browserVersion: '120.0',
      telemetry: false,
    });
  });
  it('fails the exit code on budget failure', () => {
    expect(benchCliExitCode(['pass', 'fail'])).toBe(1);
    expect(benchCliExitCode(['pass', 'waived'])).toBe(0);
    expect(benchCliExitCode(undefined)).toBe(0);
  });
});
