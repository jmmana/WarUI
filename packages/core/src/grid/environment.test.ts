import { describe, expect, it } from 'vitest';
import { VERSION } from '../version.js';
import { createBenchRunner, createScenarioRegistry } from './bench-runner.js';
import {
  benchHarnessVersion,
  collectEnvironment,
  detectTimerResolution,
  environmentFieldKeys,
  exportEnvironmentJson,
} from './environment.js';

const chrome =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

describe('collectEnvironment', () => {
  it('marks every field unavailable without throwing when APIs are missing', () => {
    const info = collectEnvironment({ globals: {} });
    for (const key of [
      'browserName',
      'userAgent',
      'os',
      'logicalCores',
      'deviceMemoryGb',
      'devicePixelRatio',
      'viewport',
      'timerResolutionMs',
    ] as const)
      expect(info.fields[key]).toEqual({ value: null, source: 'unavailable' });
    expect(info.fields.warGridVersion?.value).toBe(VERSION);
    expect(info.fields.harnessVersion?.value).toBe(benchHarnessVersion);
    expect(info.fields.timestamp?.source).toBe('detected');
    expect(Object.keys(info.fields).sort()).toEqual(
      [...environmentFieldKeys].sort(),
    );
  });

  it('survives APIs that throw', () => {
    const nav = {};
    Object.defineProperty(nav, 'userAgent', {
      get() {
        throw new Error('blocked');
      },
    });
    const info = collectEnvironment({ globals: { navigator: nav } });
    expect(info.fields.userAgent?.source).toBe('unavailable');
  });

  it('reads detected and estimated values', () => {
    const info = collectEnvironment({
      now: () => 0,
      globals: {
        navigator: {
          userAgent: chrome,
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        window: {
          devicePixelRatio: 2,
          innerWidth: 1000,
          innerHeight: 500,
          outerWidth: 1000,
        },
      },
    });
    expect(info.fields.browserName).toEqual({
      value: 'Chrome',
      source: 'detected',
    });
    expect(info.fields.browserVersion?.value).toBe('120.0.0.0');
    expect(info.fields.os).toEqual({ value: 'Windows', source: 'estimated' });
    expect(info.fields.logicalCores?.value).toBe(4);
    expect(info.fields.deviceMemoryGb?.source).toBe('estimated');
    expect(info.fields.viewport?.value).toBe('1000x500');
    expect(info.fields.pageZoom?.value).toBe(100);
    expect(info.fields.timestamp?.value).toBe('1970-01-01T00:00:00.000Z');
    expect(info.warnings).toEqual([]);
  });

  it('warns about page zoom and a coarse timer', () => {
    let t = 0;
    const info = collectEnvironment({
      globals: {
        window: { innerWidth: 500, outerWidth: 1000 },
        performance: { now: () => (t += 1) },
      },
    });
    expect(info.fields.timerResolutionMs?.value).toBe(1);
    expect(info.warnings.some((w) => w.includes('zoom'))).toBe(true);
    expect(info.warnings.some((w) => w.includes('coarsened'))).toBe(true);
  });

  it('detects timer resolution and tolerates a missing timer', () => {
    let t = 0;
    expect(detectTimerResolution({ now: () => (t += 0.1) })).toBeCloseTo(0.1);
    expect(detectTimerResolution(undefined)).toBeUndefined();
    expect(detectTimerResolution({ now: () => 5 })).toBeUndefined();
  });

  it('marks overrides as user-entered in exported JSON and ignores blanks', () => {
    const info = collectEnvironment({
      globals: {},
      overrides: { cpuModel: ' M2 Pro ', machineLabel: '  ' },
    });
    const json = JSON.parse(exportEnvironmentJson(info)) as {
      fields: Record<string, { value: unknown; source: string }>;
    };
    expect(json.fields.cpuModel).toEqual({
      value: 'M2 Pro',
      source: 'user-entered',
    });
    expect(json.fields.machineLabel?.source).toBe('unavailable');
  });

  it('omits excluded fields', () => {
    const info = collectEnvironment({
      globals: {},
      exclude: ['deviceMemoryGb'],
      overrides: { deviceMemoryGb: 16 },
    });
    expect(info.fields.deviceMemoryGb).toBeUndefined();
  });
});

describe('runner environment stamp', () => {
  it('stamps overrides on subsequent runs only', async () => {
    const registry = createScenarioRegistry();
    registry.register({
      id: 's',
      label: 's',
      operation: 'probe',
      rows: 0,
      columns: 0,
      mount() {},
    });
    const runner = createBenchRunner({
      registry,
      createContainer: () => ({}) as HTMLElement,
      removeContainer: () => undefined,
      nextPaint: () => Promise.resolve(),
      isHidden: () => false,
    });
    const first = await runner.run('s', { iterations: 1 });
    runner.setEnvironmentOverrides({ machineLabel: 'Laptop A' });
    const second = await runner.run('s', { iterations: 1 });
    expect(first.environment.fields.machineLabel?.source).toBe('unavailable');
    expect(second.environment.fields.machineLabel).toEqual({
      value: 'Laptop A',
      source: 'user-entered',
    });
  });
});
