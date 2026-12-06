import { describe, expect, it } from 'vitest';
import {
  createBenchRunner,
  createScenarioRegistry,
  scenarioRegistry,
  standardScenarioId,
  type BenchIterationResult,
  type BenchRunnerState,
} from './bench-runner.js';

const fake = () => ({}) as HTMLElement;

function setup(mount?: () => void) {
  const counts = { mounted: 0, destroyed: 0, removed: 0 };
  const registry = createScenarioRegistry();
  registry.register({
    id: 's',
    label: 'S',
    operation: 'initial render',
    rows: 1,
    columns: 1,
    mount() {
      counts.mounted++;
      mount?.();
      return {
        destroy() {
          counts.destroyed++;
        },
      };
    },
  });
  let clock = 0;
  const states: BenchRunnerState[] = [];
  const rows: BenchIterationResult[] = [];
  return { counts, registry, states, rows, clockRef: () => (clock += 5) };
}

describe('bench runner', () => {
  it('produces N rows and tears down every container', async () => {
    const s = setup();
    const runner = createBenchRunner({
      registry: s.registry,
      createContainer: fake,
      removeContainer: () => void s.counts.removed++,
      now: s.clockRef,
      nextPaint: () => Promise.resolve(),
      isHidden: () => false,
      onStateChange: (st) => s.states.push(st),
      onIterationComplete: (r) => s.rows.push(r),
    });
    expect(runner.getState()).toBe('idle');
    const result = await runner.run('s', { iterations: 5 });
    expect(result.status).toBe('complete');
    expect(result.iterations).toHaveLength(5);
    expect(s.rows).toHaveLength(5);
    expect(s.counts).toEqual({ mounted: 5, destroyed: 5, removed: 5 });
    expect(result.summary?.count).toBe(5);
    expect(result.summary?.medianMs).toBe(5);
    expect(s.states).toEqual(['running', 'complete']);
  });

  it('supports the minimum iteration count and a warm-up state', async () => {
    const s = setup();
    const runner = createBenchRunner({
      registry: s.registry,
      createContainer: fake,
      removeContainer: () => undefined,
      nextPaint: () => Promise.resolve(),
      isHidden: () => false,
      warmup: 1,
      onStateChange: (st) => s.states.push(st),
    });
    const result = await runner.run('s', { iterations: 1 });
    expect(result.iterations).toHaveLength(1);
    expect(s.counts.mounted).toBe(2);
    expect(s.states).toEqual(['warming', 'running', 'complete']);
  });

  it('marks aborted runs incomplete without statistics', async () => {
    const s = setup();
    const runner = createBenchRunner({
      registry: s.registry,
      createContainer: fake,
      removeContainer: () => undefined,
      nextPaint: () => Promise.resolve(),
      isHidden: () => false,
      onIterationComplete: (r) => {
        if (r.index === 1) runner.abort();
      },
    });
    const result = await runner.run('s', { iterations: 10 });
    expect(result.status).toBe('incomplete');
    expect(result.iterations).toHaveLength(2);
    expect(result.summary).toBeUndefined();
    expect(runner.getState()).toBe('aborted');
    expect(s.counts.destroyed).toBe(2);
  });

  it('flags iterations measured while the tab was hidden', async () => {
    const s = setup();
    let hidden = true;
    const runner = createBenchRunner({
      registry: s.registry,
      createContainer: fake,
      removeContainer: () => undefined,
      nextPaint: () => Promise.resolve(),
      isHidden: () => hidden,
      waitVisible: () => {
        hidden = false;
        return Promise.resolve();
      },
    });
    const result = await runner.run('s', { iterations: 3 });
    expect(result.iterations.map((r) => r.tabHidden)).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('records a mount error and keeps running', async () => {
    let n = 0;
    const s = setup(() => {
      if (n++ === 1) throw new Error('boom');
    });
    const runner = createBenchRunner({
      registry: s.registry,
      createContainer: fake,
      removeContainer: () => undefined,
      nextPaint: () => Promise.resolve(),
      isHidden: () => false,
    });
    const result = await runner.run('s', { iterations: 3 });
    expect(result.iterations.map((r) => r.status)).toEqual([
      'ok',
      'error',
      'ok',
    ]);
    expect(result.iterations[1]?.error).toBe('boom');
    expect(result.summary?.count).toBe(2);
    expect(s.counts.mounted).toBe(3);
    expect(s.counts.destroyed).toBe(2);
  });

  it('reports a container failure through onRunError', async () => {
    const s = setup();
    const errors: unknown[] = [];
    const runner = createBenchRunner({
      registry: s.registry,
      createContainer: () => {
        throw new Error('no container');
      },
      isHidden: () => false,
      onRunError: (e) => errors.push(e),
    });
    const result = await runner.run('s', { iterations: 2 });
    expect(result.status).toBe('error');
    expect(runner.getState()).toBe('error');
    expect(errors).toHaveLength(1);
  });

  it('rejects unknown scenarios, bad counts and concurrent runs', async () => {
    const s = setup();
    const runner = createBenchRunner({
      registry: s.registry,
      createContainer: fake,
      removeContainer: () => undefined,
      nextPaint: () => Promise.resolve(),
      isHidden: () => false,
    });
    await expect(runner.run('nope')).rejects.toThrow('unknown scenario');
    await expect(runner.run('s', { iterations: 0 })).rejects.toThrow(
      'positive integer',
    );
    const first = runner.run('s', { iterations: 2 });
    await expect(runner.run('s')).rejects.toThrow('already in progress');
    await first;
  });

  it('registers the standard scenario by default', () => {
    const scenario = scenarioRegistry.get(standardScenarioId);
    expect(scenario?.rows).toBe(10_000);
    expect(scenario?.columns).toBe(20);
    expect(scenario?.operation).toBe('initial render');
  });
});
