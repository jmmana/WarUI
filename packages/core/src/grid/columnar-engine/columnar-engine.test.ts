// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  createColumnarEngine,
  createInlineWorker,
  EngineError,
  probeEngineCapabilities,
  type WorkerLike,
} from './columnar-engine.js';
import {
  buildKernelModule,
  instantiateKernel,
  jsAggregate,
  supportsMemory64,
  WASM32_MAX_BYTES,
} from './wasm-kernel.js';
import type { HostResponse } from './worker-host.js';

/** Deterministic fixture with nulls (NaN) and values whose sum depends on addition order. */
const fixture = (n = 50_003) =>
  Float64Array.from({ length: n }, (_, i) =>
    i % 11 === 0 ? Number.NaN : Math.sin(i) * 1e6 + i / 7,
  );
const caught = <T>(promise: Promise<T>) =>
  promise.then(
    () => undefined,
    (error: unknown) => error,
  );

describe('GRID-A01-F30 worker-based columnar WebAssembly engine', () => {
  it('emits valid wasm32 and Memory64 kernel modules', () => {
    expect(
      WebAssembly.validate(
        buildKernelModule({ memory64: false, maxPages: 65_536 }),
      ),
    ).toBe(true);
    expect(supportsMemory64()).toBe(true);
    expect(
      WebAssembly.validate(
        buildKernelModule({ memory64: true, maxPages: 262_144 }),
      ),
    ).toBe(true);
  });

  it('a sum over the same fixture yields the same result in both supported builds', async () => {
    const amount = fixture();
    const results = new Map<string, number | null>();
    for (const wasmBuild of ['wasm64', 'wasm32', 'js'] as const) {
      const engine = createColumnarEngine({ wasmBuild, chunkSize: 4_096 });
      await engine.load({ amount });
      const result = await engine.query({ op: 'sum', column: 'amount' }).result;
      expect(result.build).toBe(wasmBuild);
      results.set(wasmBuild, result.value);
      engine.dispose();
    }
    const expected = jsAggregate('sum', amount, 0, amount.length, 0);
    expect(results.get('wasm64')).toBe(expected);
    expect(results.get('wasm32')).toBe(expected);
    expect(results.get('js')).toBe(expected);
  });

  it('min, max and count match in every build; an all-null column has no min', async () => {
    const amount = fixture(9_999);
    const empty = new Float64Array(9_999).fill(Number.NaN);
    for (const wasmBuild of ['wasm64', 'wasm32'] as const) {
      const kernel = await instantiateKernel(wasmBuild, 1024 ** 3);
      expect(kernel.ensureBytes(amount.byteLength)).toBe(true);
      kernel.view(0, amount.length).set(amount);
      expect(kernel.run('min', 0, amount.length, Infinity)).toBe(
        jsAggregate('min', amount, 0, amount.length, Infinity),
      );
      expect(kernel.run('max', 0, amount.length, -Infinity)).toBe(
        jsAggregate('max', amount, 0, amount.length, -Infinity),
      );
      expect(kernel.run('count', 0, amount.length, 0)).toBe(9_999 - 909);
      const engine = createColumnarEngine({ wasmBuild });
      await engine.load({ amount, empty: [...empty].map(() => null) });
      expect(
        (await engine.query({ op: 'min', column: 'empty' }).result).value,
      ).toBeNull();
      expect(
        (await engine.query({ op: 'count', column: 'amount' }).result).value,
      ).toBe(9_090);
      engine.dispose();
    }
  });

  it('a forced unsupported Memory64 configuration selects the wasm32 fallback and its capacity', async () => {
    const forced = probeEngineCapabilities({
      wasmBuild: 'wasm64',
      simulate: { memory64: false },
    });
    expect(forced).toMatchObject({
      memory64: false,
      requestedBuild: 'wasm64',
      selectedBuild: 'wasm32',
      fallbackReason: 'memory64-unsupported',
      capacityBytes: WASM32_MAX_BYTES,
      maxMemoryBytes: 16 * 1024 ** 3,
    });
    const engine = createColumnarEngine({
      wasmBuild: 'wasm64',
      simulate: { memory64: false },
    });
    await engine.load({ amount: fixture(100) });
    const result = await engine.query({ op: 'sum', column: 'amount' }).result;
    expect(result.build).toBe('wasm32');
    expect(engine.getEngineCapabilities().fallbackReason).toBe(
      'memory64-unsupported',
    );
    engine.dispose();
    expect(
      probeEngineCapabilities({
        wasmBuild: 'wasm32',
        simulate: { webAssembly: false },
      }),
    ).toMatchObject({
      selectedBuild: 'js',
      fallbackReason: 'webassembly-unsupported',
    });
    expect(
      probeEngineCapabilities({ maxMemoryBytes: 64 * 1024 ** 3 })
        .maxMemoryBytes,
    ).toBe(16 * 1024 ** 3);
  });

  it('cancelling a running query prevents its result from replacing a newer result', async () => {
    const engine = createColumnarEngine({
      wasmBuild: 'wasm32',
      chunkSize: 1_000,
    });
    await engine.load({ big: fixture(200_000) });
    const applied = vi.fn();
    engine.onResult(applied);
    const slow = engine.query({ op: 'sum', column: 'big' });
    const newer = engine.query({ op: 'count', column: 'big' });
    slow.cancel();
    const error = await caught(slow.result);
    expect(error).toBeInstanceOf(EngineError);
    expect((error as EngineError).code).toBe('cancelled');
    const result = await newer.result;
    expect(engine.getLatestResult()).toEqual(result);
    expect(applied).toHaveBeenCalledTimes(1);
    // A later query still works, so the cancelled one did not block the worker.
    await engine.query({ op: 'max', column: 'big' }).result;
    expect(engine.getLatestResult()?.generation).toBeGreaterThan(
      newer.generation,
    );
    engine.dispose();
  });

  it('drops an older result that arrives after a newer one', async () => {
    const posted: { type: string; generation?: number }[] = [];
    let deliver: ((data: HostResponse) => void) | undefined;
    const worker: WorkerLike = {
      postMessage: (message) =>
        void posted.push(message as { type: string; generation?: number }),
      addEventListener(type, listener) {
        if (type === 'message')
          deliver = (data) => listener(new MessageEvent('message', { data }));
      },
      terminate: () => undefined,
    };
    const engine = createColumnarEngine({ createWorker: () => worker });
    const first = engine.query({ op: 'sum', column: 'a' });
    const second = engine.query({ op: 'sum', column: 'a' });
    const reply = (generation: number, value: number) =>
      deliver?.({
        type: 'result',
        generation,
        value,
        build: 'js',
        elapsedMs: 0,
      });
    reply(second.generation, 2);
    reply(first.generation, 1);
    expect((await second.result).applied).toBe(true);
    expect((await first.result).applied).toBe(false);
    expect(engine.getLatestResult()?.value).toBe(2);
    expect(posted[0]).toMatchObject({ type: 'init' });
    engine.dispose();
  });

  it('falls back to the TypeScript kernel when an allocation fails before the ceiling', async () => {
    const onEngineError = vi.fn();
    // Real refusal: a 64 KiB ceiling cannot hold 80 000 doubles.
    const engine = createColumnarEngine({
      wasmBuild: 'wasm32',
      maxMemoryBytes: 64 * 1024,
      onEngineError,
    });
    const amount = fixture(80_000);
    await engine.load({ amount });
    expect(onEngineError.mock.calls[0]?.[0]).toMatchObject({
      code: 'allocation-failed',
    });
    expect(engine.getEngineCapabilities()).toMatchObject({
      selectedBuild: 'js',
      fallbackReason: 'allocation-failed',
    });
    const result = await engine.query({ op: 'sum', column: 'amount' }).result;
    expect(result.value).toBe(jsAggregate('sum', amount, 0, amount.length, 0));
    engine.dispose();
    // Simulated device refusal well below the 16 GiB ceiling.
    const simulated = createColumnarEngine({
      wasmBuild: 'wasm64',
      simulate: { allocationLimitBytes: 1_000 },
      onEngineError,
    });
    await simulated.load({ amount: fixture(1_000) });
    expect(simulated.getEngineCapabilities().selectedBuild).toBe('js');
    simulated.dispose();
  });

  it('reports transfer errors', async () => {
    const onEngineError = vi.fn();
    const engine = createColumnarEngine({ onEngineError });
    const amount = fixture(10);
    structuredClone(amount.buffer, { transfer: [amount.buffer] }); // detaches it
    const error = await caught(engine.load({ amount }, { transfer: true }));
    expect(error).toMatchObject({ code: 'transfer' });
    expect(onEngineError).toHaveBeenCalledWith(error);
    engine.dispose();
  });

  it('rejects pending queries when the worker crashes and restarts on the next query', async () => {
    const onEngineError = vi.fn();
    const created: WorkerLike[] = [];
    let crashNext = true;
    const createWorker = (): WorkerLike => {
      const inner = createInlineWorker();
      const errors: ((event: Event) => void)[] = [];
      const worker: WorkerLike = {
        postMessage(message, transfer) {
          if (crashNext && (message as { type: string }).type === 'query') {
            crashNext = false;
            setTimeout(() => {
              for (const listener of errors) listener(new Event('error'));
            }, 0);
            return;
          }
          inner.postMessage(message, transfer);
        },
        addEventListener(type, listener) {
          if (type === 'error') errors.push(listener);
          else inner.addEventListener(type, listener);
        },
        terminate: () => inner.terminate(),
      };
      created.push(worker);
      return worker;
    };
    const engine = createColumnarEngine({ createWorker, onEngineError });
    expect(engine.getEngineCapabilities().worker).toBe(true);
    const amount = fixture(1_000);
    await engine.load({ amount });
    const error = await caught(
      engine.query({ op: 'sum', column: 'amount' }).result,
    );
    expect(error).toMatchObject({ code: 'worker-crashed' });
    expect(onEngineError).toHaveBeenCalledWith(error);
    const result = await engine.query({ op: 'sum', column: 'amount' }).result;
    expect(created).toHaveLength(2);
    expect(result.value).toBe(jsAggregate('sum', amount, 0, amount.length, 0));
    engine.dispose();
    expect(() => engine.query({ op: 'sum', column: 'amount' })).toThrow(
      /disposed/,
    );
  });

  it('reports unknown columns and queries before load', async () => {
    const engine = createColumnarEngine({ wasmBuild: 'js' });
    await expect(
      engine.query({ op: 'sum', column: 'x' }).result,
    ).rejects.toMatchObject({ code: 'not-loaded' });
    await engine.load({ a: [1, 2, null] });
    await expect(
      engine.query({ op: 'sum', column: 'x' }).result,
    ).rejects.toMatchObject({ code: 'unknown-column' });
    expect((await engine.query({ op: 'sum', column: 'a' }).result).value).toBe(
      3,
    );
    await expect(engine.load({ a: [1], b: [1, 2] })).rejects.toMatchObject({
      code: 'invalid-request',
    });
    expect((await engine.ready()).selectedBuild).toBe('js');
    engine.dispose();
  });
});
