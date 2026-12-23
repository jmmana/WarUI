import { mulberry32 as mulberry32 } from '../../base/reliability-kit.js';

export interface WarDataListHarnessTarget {
  getItemKeys(): PropertyKey[];
  select(key: PropertyKey): void;
  pressKey(key: string): void;
  getSelectedKeys(): PropertyKey[];
  getFocusedKey(): PropertyKey | undefined;
  settled(): Promise<unknown>;
}


/** Test harness: stable queries and actions over a list (F10). */
export class WarDataListHarness {
  private constructor(private readonly target: WarDataListHarnessTarget) {}
  static create(target: WarDataListHarnessTarget): WarDataListHarness {
    return new WarDataListHarness(target);
  }
  getItems(): PropertyKey[] {
    return this.target.getItemKeys();
  }
  getItemByKey(key: PropertyKey): PropertyKey | undefined {
    return this.getItems().find((k) => k === key);
  }
  select(key: PropertyKey): this {
    this.target.select(key);
    return this;
  }
  pressKey(key: string): this {
    this.target.pressKey(key);
    return this;
  }
  getSelectedKeys(): PropertyKey[] {
    return this.target.getSelectedKeys();
  }
  getFocusedKey(): PropertyKey | undefined {
    return this.target.getFocusedKey();
  }
  async waitForStable(): Promise<void> {
    await this.target.settled();
  }
}


export type WarDataListFixtureField =
  'id' | 'name' | 'number' | 'boolean' | readonly string[];


/** Deterministic fixtures from a schema and a seed (F11). */
export function createFixtures<
  T extends Record<string, unknown> = Record<string, unknown>,
>(
  schema: Record<string, WarDataListFixtureField>,
  count: number,
  seed = 1,
): T[] {
  const random = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const row: Record<string, unknown> = {};
    for (const [field, kind] of Object.entries(schema)) {
      if (kind === 'id') row[field] = i + 1;
      else if (kind === 'name')
        row[field] = `Name ${Math.floor(random() * 1000)}`;
      else if (kind === 'number') row[field] = Math.floor(random() * 100);
      else if (kind === 'boolean') row[field] = random() > 0.5;
      else row[field] = kind[Math.floor(random() * kind.length)];
    }
    return row as T;
  });
}


export class WarDataListMockDataSource<T> {
  calls = 0;
  constructor(
    private readonly rows: readonly T[],
    private readonly options: {
      latencyMs?: number;
      failOnPage?: number;
      totalCount?: number;
      wait?: (ms: number) => Promise<void>;
    } = {},
  ) {}
  async load(
    page: number,
    size: number,
  ): Promise<{ items: T[]; total: number }> {
    this.calls++;
    if (this.options.latencyMs)
      await (
        this.options.wait ??
        ((ms) => new Promise<void>((r) => setTimeout(r, ms)))
      )(this.options.latencyMs);
    if (page === this.options.failOnPage)
      throw new Error(`Mock failure on page ${page}`);
    return {
      items: this.rows.slice((page - 1) * size, page * size),
      total: this.options.totalCount ?? this.rows.length,
    };
  }
}


/** Stable e2e selector contract (F12). */
export function testSelector(
  parts: { key?: PropertyKey; state?: string; prefix?: string } = {},
): string {
  const prefix = parts.prefix ? `[data-testid^="${parts.prefix}"]` : '';
  const key =
    parts.key === undefined ? '' : `[data-war-item-key="${String(parts.key)}"]`;
  const state = parts.state ? `[data-war-state~="${parts.state}"]` : '';
  return `[data-war-component="data-list"] ${prefix}${key}${state}`.replace(
    / $/,
    '',
  );
}


export interface WarDataListA11yFinding {
  rule: string;
  message: string;
}


/** Lightweight structural audit of rendered markup (F13). */
export function runA11yAudit(root: ParentNode): WarDataListA11yFinding[] {
  const findings: WarDataListA11yFinding[] = [];
  const list = root.querySelector('[role="list"], [role="listbox"]');
  if (!list)
    return [{ rule: 'role', message: 'No list or listbox role found.' }];
  const items = list.querySelectorAll('[role="listitem"], [role="option"]');
  if (
    list.getAttribute('role') === 'listbox' &&
    !list.hasAttribute('aria-label') &&
    !list.hasAttribute('aria-labelledby')
  )
    findings.push({
      rule: 'name',
      message: 'listbox needs an accessible name.',
    });
  const tabbable = [...items].filter((i) => i.getAttribute('tabindex') === '0');
  if (items.length && tabbable.length !== 1)
    findings.push({
      rule: 'roving',
      message: `Expected one tabbable item, found ${tabbable.length}.`,
    });
  return findings;
}


export interface WarDataListKeyboardContract {
  steps: { press: string; expectFocus: PropertyKey }[];
}


export function assertKeyboardContract(
  harness: WarDataListHarness,
  contract: WarDataListKeyboardContract,
): string[] {
  const failures: string[] = [];
  for (const step of contract.steps) {
    harness.pressKey(step.press);
    const actual = harness.getFocusedKey();
    if (actual !== step.expectFocus)
      failures.push(
        `${step.press}: expected ${String(step.expectFocus)}, got ${String(actual)}`,
      );
  }
  return failures;
}


export interface WarDataListVisualConfig {
  themes: readonly string[];
  density: readonly string[];
  dir: readonly ('ltr' | 'rtl')[];
  states: readonly string[];
  threshold: number;
}


export function buildVisualMatrix(config: WarDataListVisualConfig): string[] {
  const names: string[] = [];
  for (const theme of config.themes)
    for (const density of config.density)
      for (const dir of config.dir)
        for (const state of config.states)
          names.push(`${theme}-${density}-${dir}-${state}`);
  return names;
}


/** Fraction of differing pixels; passes when under the threshold. */
export function diffRatio(
  a: ArrayLike<number>,
  b: ArrayLike<number>,
  threshold: number,
): { ratio: number; passed: boolean } {
  const length = Math.max(a.length, b.length);
  if (!length) return { ratio: 0, passed: true };
  let diff = 0;
  for (let i = 0; i < length; i++) if (a[i] !== b[i]) diff++;
  const ratio = diff / length;
  return { ratio, passed: ratio <= threshold };
}


/** Deterministic scheduler: queued work runs only when flushed (F15). */
export function createDeterministicScheduler(start = 0) {
  let time = start;
  const queue: { at: number; run: () => void }[] = [];
  return {
    now: () => time,
    schedule(run: () => void, delay = 0) {
      queue.push({ at: time + delay, run });
    },
    flushScheduled(advance = Infinity): number {
      const limit = time + advance;
      let ran = 0;
      queue.sort((x, y) => x.at - y.at);
      while (queue.length && queue[0]!.at <= limit) {
        const next = queue.shift()!;
        time = Math.max(time, next.at);
        next.run();
        ran++;
      }
      return ran;
    },
  };
}
