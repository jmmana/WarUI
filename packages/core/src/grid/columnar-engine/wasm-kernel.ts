/**
 * Columnar aggregate kernels for GRID-A01-F30.
 *
 * The WebAssembly kernels are real wasm modules, emitted as bytes by the small
 * encoder below (no wasm toolchain, no eval). Each module exports one memory
 * plus `sum`, `min`, `max`, `count` and `grow`. The wasm32 build uses 32-bit
 * memory addresses (4 GiB address space); the wasm64 build uses the Memory64
 * proposal (64-bit addresses). The pure TypeScript kernel performs the same
 * left-to-right additions, so all builds return bit-identical results.
 */

export type AggregateOp = 'sum' | 'min' | 'max' | 'count';
export type KernelBuild = 'wasm64' | 'wasm32' | 'js';

export const WASM_PAGE_BYTES = 65_536;
/** wasm32 addresses at most 65 536 pages = 4 GiB. */
export const WASM32_MAX_BYTES = 4 * 1024 ** 3;
/** Default and maximum configurable ceiling of the Memory64 build: 16 GiB. */
export const WASM64_MAX_BYTES = 16 * 1024 ** 3;

const OPS: readonly AggregateOp[] = ['sum', 'min', 'max', 'count'];

/** Unsigned LEB128. */
function leb(value: number): number[] {
  const out: number[] = [];
  let rest = value;
  do {
    let byte = rest % 128;
    rest = Math.floor(rest / 128);
    if (rest > 0) byte |= 0x80;
    out.push(byte);
  } while (rest > 0);
  return out;
}

const vec = (items: readonly number[][]): number[] => [
  ...leb(items.length),
  ...items.flat(),
];
const section = (id: number, body: readonly number[]): number[] => [
  id,
  ...leb(body.length),
  ...body,
];
const name = (text: string): number[] => [
  ...leb(text.length),
  ...[...text].map((c) => c.charCodeAt(0)),
];

const F64 = 0x7c;
const ONE_F64 = [0, 0, 0, 0, 0, 0, 0xf0, 0x3f];

/** Emits the kernel module bytes for one build. */
export function buildKernelModule(options: {
  readonly memory64: boolean;
  readonly maxPages: number;
}): Uint8Array<ArrayBuffer> {
  const wide = options.memory64;
  const A = wide ? 0x7e : 0x7f; // i64 or i32 address type
  const constOp = wide ? 0x42 : 0x41;
  const shl = wide ? 0x86 : 0x74;
  const add = wide ? 0x7c : 0x6a;
  const geU = wide ? 0x5a : 0x4f;
  const maxPages = Math.max(1, Math.floor(options.maxPages));

  // Locals: 0 ptr, 1 len, 2 acc, 3 end, 4 value.
  const combine: Record<AggregateOp, number[]> = {
    sum: [0x20, 2, 0x20, 4, 0xa0],
    min: [0x20, 2, 0x20, 4, 0xa4],
    max: [0x20, 2, 0x20, 4, 0xa5],
    count: [0x20, 2, 0x44, ...ONE_F64, 0xa0],
  };
  const aggregate = (op: AggregateOp): number[] => {
    const code = [
      ...vec([
        [1, A],
        [1, F64],
      ]),
      // end = ptr + (len << 3)
      0x20,
      0,
      0x20,
      1,
      constOp,
      3,
      shl,
      add,
      0x21,
      3,
      0x02,
      0x40, // block
      0x03,
      0x40, // loop
      0x20,
      0,
      0x20,
      3,
      geU,
      0x0d,
      1, // br_if exit when ptr >= end
      0x20,
      0,
      0x2b,
      3,
      0,
      0x21,
      4, // value = f64.load(ptr)
      0x20,
      4,
      0x20,
      4,
      0x61,
      0x04,
      0x40, // if value == value (skip NaN nulls)
      ...combine[op],
      0x21,
      2, // acc = ...
      0x0b, // end if
      0x20,
      0,
      constOp,
      8,
      add,
      0x21,
      0, // ptr += 8
      0x0c,
      0, // br loop
      0x0b, // end loop
      0x0b, // end block
      0x20,
      2, // return acc
      0x0b,
    ];
    return [...leb(code.length), ...code];
  };
  const growBody = [0, 0x20, 0, 0x40, 0, 0x0b];

  const bytes = [
    0x00,
    0x61,
    0x73,
    0x6d,
    0x01,
    0x00,
    0x00,
    0x00,
    ...section(
      1,
      vec([
        [0x60, ...vec([[A], [A], [F64]]), ...vec([[F64]])],
        [0x60, ...vec([[A]]), ...vec([[A]])],
      ]),
    ),
    ...section(3, vec([[0], [0], [0], [0], [1]])),
    ...section(5, vec([[wide ? 0x05 : 0x01, ...leb(1), ...leb(maxPages)]])),
    ...section(
      7,
      vec([
        [...name('memory'), 0x02, 0],
        ...OPS.map((op, index) => [...name(op), 0x00, index]),
        [...name('grow'), 0x00, 4],
      ]),
    ),
    ...section(
      10,
      vec([...OPS.map(aggregate), [...leb(growBody.length), ...growBody]]),
    ),
  ];
  return new Uint8Array(bytes);
}

/** Initial accumulator per operation. */
export const initialValue = (op: AggregateOp): number =>
  op === 'min' ? Infinity : op === 'max' ? -Infinity : 0;

/** Pure TypeScript kernel with the same evaluation order as the wasm kernels. */
export function jsAggregate(
  op: AggregateOp,
  data: Float64Array,
  start: number,
  length: number,
  accumulator: number,
): number {
  let acc = accumulator;
  const end = start + length;
  for (let i = start; i < end; i++) {
    const value = data[i] as number;
    if (value !== value) continue;
    if (op === 'sum') acc = acc + value;
    else if (op === 'min') acc = Math.min(acc, value);
    else if (op === 'max') acc = Math.max(acc, value);
    else acc = acc + 1;
  }
  return acc;
}

type Address = number | bigint;
interface KernelExports {
  readonly memory: WebAssembly.Memory;
  readonly grow: (pages: Address) => Address;
  readonly sum: (ptr: Address, len: Address, acc: number) => number;
  readonly min: (ptr: Address, len: Address, acc: number) => number;
  readonly max: (ptr: Address, len: Address, acc: number) => number;
  readonly count: (ptr: Address, len: Address, acc: number) => number;
}

/** A wasm kernel instance with typed helpers. */
export interface WasmKernel {
  readonly build: 'wasm64' | 'wasm32';
  /** Grows memory to hold at least `bytes`. False when the engine refuses the allocation. */
  ensureBytes(bytes: number): boolean;
  byteLength(): number;
  view(byteOffset: number, length: number): Float64Array;
  run(
    op: AggregateOp,
    byteOffset: number,
    length: number,
    accumulator: number,
  ): number;
}

export function supportsWebAssembly(): boolean {
  return (
    typeof WebAssembly === 'object' &&
    typeof WebAssembly.validate === 'function'
  );
}

/** True when this engine validates the Memory64 kernel. */
export function supportsMemory64(): boolean {
  if (!supportsWebAssembly()) return false;
  try {
    return WebAssembly.validate(
      buildKernelModule({ memory64: true, maxPages: 1 }),
    );
  } catch {
    return false;
  }
}

/** Instantiates one wasm build; `ceilingBytes` becomes the declared memory maximum. */
export async function instantiateKernel(
  build: 'wasm64' | 'wasm32',
  ceilingBytes: number,
): Promise<WasmKernel> {
  const memory64 = build === 'wasm64';
  const limit = Math.min(
    ceilingBytes,
    memory64 ? WASM64_MAX_BYTES : WASM32_MAX_BYTES,
  );
  const maxPages = Math.max(1, Math.floor(limit / WASM_PAGE_BYTES));
  const source = await WebAssembly.instantiate(
    buildKernelModule({ memory64, maxPages }),
  );
  const exports = source.instance.exports as unknown as KernelExports;
  const address = (n: number): Address => (memory64 ? BigInt(n) : n);
  return {
    build,
    byteLength: () => exports.memory.buffer.byteLength,
    ensureBytes(bytes) {
      const have = exports.memory.buffer.byteLength;
      if (bytes <= have) return true;
      const pages = Math.ceil((bytes - have) / WASM_PAGE_BYTES);
      if (have / WASM_PAGE_BYTES + pages > maxPages) return false;
      return Number(exports.grow(address(pages))) !== -1;
    },
    view: (byteOffset, length) =>
      new Float64Array(exports.memory.buffer, byteOffset, length),
    run: (op, byteOffset, length, accumulator) =>
      exports[op](address(byteOffset), address(length), accumulator),
  };
}
