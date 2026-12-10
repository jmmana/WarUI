/** Test helpers for WarMultiSelect: test ids, harness, key scripts, mock sources, event order. */
export interface MsFieldLike extends HTMLElement {
  selectedValues: readonly unknown[];
  updateComplete: Promise<boolean>;
}

/** Stable test id of a part: `<prefix>-<part>`; an empty prefix opts out. */
export function msTestId(
  part: string,
  prefix = 'war-multi-select',
): string | undefined {
  return prefix ? `${prefix}-${part}` : undefined;
}

/** Stamps data-testid on the interactive parts inside the shadow root. */
export function msApplyTestIds(
  field: HTMLElement,
  prefix = 'war-multi-select',
): string[] {
  const out: string[] = [];
  const parts = ['input', 'listbox', 'chip', 'chip-remove', 'option'];
  for (const part of parts) {
    const id = msTestId(part, prefix);
    field.shadowRoot?.querySelectorAll(`[part~="${part}"]`).forEach((n, i) => {
      if (id) n.setAttribute('data-testid', `${id}-${i}`);
      out.push(`${id ?? ''}-${i}`);
    });
  }
  return out;
}

const inputOf = (f: HTMLElement) =>
  f.shadowRoot?.querySelector<HTMLInputElement>('[part=input]') ?? null;
const optionsOf = (f: HTMLElement) => [
  ...(f.shadowRoot?.querySelectorAll<HTMLElement>('[role=option]') ?? []),
];

/** Deterministic harness driving the field like a user would. */
export function msHarness(field: MsFieldLike) {
  return {
    async type(text: string): Promise<void> {
      const input = inputOf(field);
      if (!input) return;
      input.value = text;
      input.dispatchEvent(
        new Event('input', { bubbles: true, composed: true }),
      );
      await field.updateComplete;
    },
    async key(key: string): Promise<void> {
      inputOf(field)?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
      await field.updateComplete;
    },
    async pick(label: string): Promise<boolean> {
      const o = optionsOf(field).find((n) =>
        n.textContent.trim().startsWith(label),
      );
      if (!o) return false;
      o.dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true }),
      );
      await field.updateComplete;
      return true;
    },
    optionLabels: () => optionsOf(field).map((n) => n.textContent.trim()),
    chipLabels: () =>
      [...(field.shadowRoot?.querySelectorAll('[part=chip-label]') ?? [])].map(
        (n) => n.textContent.trim(),
      ),
  };
}

/** Runs a key script such as "ArrowDown ArrowDown Enter" and reports the selection. */
export async function msRunKeys(
  field: MsFieldLike,
  script: string,
): Promise<readonly unknown[]> {
  const h = msHarness(field);
  for (const k of script.split(/\s+/).filter(Boolean))
    await h.key(k === 'Space' ? ' ' : k);
  return field.selectedValues;
}

/** Waits for the options of an async source to settle. */
export async function msWaitFor(
  check: () => boolean,
  timeoutMs = 2000,
  step = 10,
): Promise<boolean> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (check()) return true;
    await new Promise((r) => setTimeout(r, step));
  }
  return check();
}

/** Mock remote source: scripted latency, failures and a call log. */
export function msMockSource<T>(
  data: readonly T[],
  options: {
    delayMs?: number;
    failTimes?: number;
    match?: (item: T, q: string) => boolean;
  } = {},
) {
  let failures = options.failTimes ?? 0;
  const calls: string[] = [];
  const match =
    options.match ??
    ((item: T, q: string) =>
      String(item).toLowerCase().includes(q.toLowerCase()));
  const source = ({ query }: { query: string }) =>
    new Promise<T[]>((resolve, reject) =>
      setTimeout(() => {
        calls.push(query);
        if (failures > 0) {
          failures--;
          reject(new Error('mock failure'));
        } else resolve(data.filter((d) => match(d, query)));
      }, options.delayMs ?? 0),
    );
  return { source, calls };
}

/** Records the order of the events a field fires. */
export function msEventOrder(
  field: HTMLElement,
  types: readonly string[],
): { order: string[]; stop(): void } {
  const order: string[] = [];
  const fn = (e: Event) => order.push(e.type);
  for (const t of types) field.addEventListener(t, fn);
  return {
    order,
    stop: () => types.forEach((t) => field.removeEventListener(t, fn)),
  };
}

/** Seeded pseudo-random action sequence for fuzzing the selection state. */
export function msFuzz(
  field: {
    select(v: unknown): boolean;
    deselect(v: unknown): boolean;
    clear(): boolean;
    selectedValues: readonly unknown[];
  },
  values: readonly unknown[],
  seed = 1,
  steps = 50,
): { invariantHeld: boolean; final: readonly unknown[] } {
  let s = seed;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  let ok = true;
  for (let i = 0; i < steps; i++) {
    const v = values[Math.floor(rnd() * values.length)];
    const r = rnd();
    if (r < 0.5) field.select(v);
    else if (r < 0.9) field.deselect(v);
    else field.clear();
    const sel = field.selectedValues;
    if (new Set(sel).size !== sel.length) ok = false;
  }
  return { invariantHeld: ok, final: field.selectedValues };
}

/** Detects listeners left behind: counts calls after teardown. */
export function msLeakProbe(
  field: HTMLElement,
  type: string,
): { remove(): number } {
  let n = 0;
  const fn = () => n++;
  field.addEventListener(type, fn);
  return {
    remove() {
      field.removeEventListener(type, fn);
      return n;
    },
  };
}
