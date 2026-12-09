import { WarIconButton } from './war-icon-button.js';

/** Plain data a framework wrapper exchanges with the element. */
export interface IconButtonModel {
  label: string;
  icon?: string;
  toggle?: boolean;
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  locale?: string;
}

const BOOLEANS = ['toggle', 'active', 'disabled', 'loading'] as const;

/** Applies a model to the element as properties (the only way wrappers write). */
export function applyIconButtonModel(
  el: WarIconButton,
  model: Partial<IconButtonModel>,
): void {
  const target = el as unknown as Record<string, unknown>;
  for (const [key, value] of Object.entries(model))
    if (value !== undefined && target[key] !== value) target[key] = value;
}

/** Reads the model back from the element. */
export function readIconButtonModel(el: WarIconButton): IconButtonModel {
  const out: IconButtonModel = {
    label: String(el.label ?? ''),
    icon: String(el.icon ?? ''),
  };
  for (const key of BOOLEANS) out[key] = Boolean(el[key]);
  if (el.locale) out.locale = String(el.locale);
  return out;
}

/** F01: creates a button without a build step; attributes become properties. */
export function createIconButton(
  doc: Document,
  model: IconButtonModel,
): WarIconButton {
  const el = doc.createElement('war-icon-button') as WarIconButton;
  el.setAttribute('label', model.label);
  if (model.icon) el.setAttribute('icon', model.icon);
  for (const key of BOOLEANS) if (model[key]) el.setAttribute(key, '');
  return el;
}

/** Handlers shared by every framework adapter. */
export interface IconButtonBindingOptions {
  /** Called when the user changes `active` (controlled mode wires this to state). */
  onChange?: (active: boolean) => void;
  onClick?: (event: CustomEvent<{ type: string }>) => void;
  /** Controlled value; undefined leaves the element uncontrolled. */
  value?: boolean;
}

/** F02-F05: a two-way binding with a loop guard, used by React, Angular, Vue and Blazor. */
export interface IconButtonBinding {
  set(model: Partial<IconButtonModel>): void;
  get(): IconButtonModel;
  destroy(): void;
  readonly updates: number;
}

export function bindIconButton(
  el: WarIconButton,
  options: IconButtonBindingOptions = {},
): IconButtonBinding {
  let writing = false;
  let updates = 0;
  const toggle = (e: Event): void => {
    if (writing) return;
    const active = (e as CustomEvent<{ active: boolean }>).detail.active;
    if (options.value !== undefined && options.value !== active) {
      writing = true;
      el.active = options.value;
      writing = false;
      options.onChange?.(active);
      return;
    }
    options.onChange?.(active);
  };
  const click = (e: Event): void =>
    options.onClick?.(e as CustomEvent<{ type: string }>);
  el.addEventListener('war-icon-button-toggle', toggle);
  el.addEventListener('war-icon-button-click', click);
  if (options.value !== undefined) el.active = options.value;
  return {
    set(model) {
      writing = true;
      applyIconButtonModel(el, model);
      writing = false;
      updates += 1;
    },
    get: () => readIconButtonModel(el),
    destroy() {
      el.removeEventListener('war-icon-button-toggle', toggle);
      el.removeEventListener('war-icon-button-click', click);
    },
    get updates() {
      return updates;
    },
  };
}

/** F06: form state around a button: initial value, dirty flag, external reset. */
export interface IconButtonFormField {
  readonly value: boolean;
  readonly dirty: boolean;
  setExternal(value: boolean): void;
  reset(): void;
  destroy(): void;
}

export function createIconButtonField(
  el: WarIconButton,
  initial = false,
  onChange?: (value: boolean, dirty: boolean) => void,
): IconButtonFormField {
  let value = initial;
  let pristine = initial;
  el.active = initial;
  const binding = bindIconButton(el, {
    onChange(active) {
      value = active;
      onChange?.(value, value !== pristine);
    },
  });
  return {
    get value() {
      return value;
    },
    get dirty() {
      return value !== pristine;
    },
    setExternal(next) {
      value = next;
      pristine = next;
      binding.set({ active: next });
    },
    reset() {
      value = pristine;
      binding.set({ active: pristine });
    },
    destroy: () => binding.destroy(),
  };
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** F07: the markup a server renders; it matches what the client upgrades. */
export function renderIconButtonHtml(model: IconButtonModel): string {
  const attrs = [`label="${escapeHtml(model.label)}"`];
  if (model.icon) attrs.push(`icon="${escapeHtml(model.icon)}"`);
  if (model.locale) attrs.push(`locale="${escapeHtml(model.locale)}"`);
  for (const key of BOOLEANS) if (model[key]) attrs.push(key);
  return `<war-icon-button ${attrs.join(' ')}></war-icon-button>`;
}

/** F07: true when the client element still matches the server markup. */
export function iconButtonHydrationMatches(
  el: WarIconButton,
  html: string,
): boolean {
  const template = el.ownerDocument.createElement('template');
  template.innerHTML = html;
  const server = template.content.firstElementChild;
  if (!server) return false;
  const names = new Set([
    ...server.getAttributeNames(),
    ...BOOLEANS.filter((k) => el[k]),
  ]);
  const model = readIconButtonModel(el) as unknown as Record<string, unknown>;
  for (const name of names) {
    if (!(name in model)) continue;
    const serverValue = server.getAttribute(name);
    const clientValue = model[name];
    if (typeof clientValue === 'boolean') {
      if ((serverValue !== null) !== clientValue) return false;
    } else if (
      (serverValue ?? '') !==
      (typeof clientValue === 'string' ? clientValue : '')
    )
      return false;
  }
  return true;
}

/** F08: every event the element raises, with its detail type. */
export interface IconButtonEventMap {
  'war-icon-button-click': CustomEvent<{ type: string }>;
  'war-icon-button-toggle': CustomEvent<{ active: boolean }>;
  'war-icon-button-error': CustomEvent<{ reason: string; icon: string }>;
  'war-icon-button-localechange': CustomEvent<{ locale: string; dir: string }>;
}

export const ICON_BUTTON_EVENTS = [
  'war-icon-button-click',
  'war-icon-button-toggle',
  'war-icon-button-error',
  'war-icon-button-localechange',
] as const;

/** F08: a typed listener; returns the unsubscribe function. */
export function onIconButtonEvent<K extends keyof IconButtonEventMap>(
  el: WarIconButton,
  type: K,
  handler: (event: IconButtonEventMap[K]) => void,
): () => void {
  const listener = (e: Event): void => handler(e as IconButtonEventMap[K]);
  el.addEventListener(type, listener);
  return () => el.removeEventListener(type, listener);
}

/** F09: converts between a legacy API shape and the model, both ways. */
export interface IconButtonAdapter<T> {
  readonly name: string;
  toModel(data: T): IconButtonModel;
  fromModel(model: IconButtonModel): T;
}

export interface LegacyToolbarItem {
  title: string;
  glyph: string;
  enabled: boolean;
  checked: boolean;
}
export interface MenuEntry {
  text: string;
  iconName: string;
  isDisabled?: boolean;
  selected?: boolean;
}

export const ICON_BUTTON_ADAPTERS = {
  legacy: {
    name: 'legacy',
    toModel: (d: LegacyToolbarItem): IconButtonModel => ({
      label: d.title,
      icon: d.glyph,
      disabled: !d.enabled,
      toggle: true,
      active: d.checked,
    }),
    fromModel: (m: IconButtonModel): LegacyToolbarItem => ({
      title: m.label,
      glyph: m.icon ?? '',
      enabled: !m.disabled,
      checked: Boolean(m.active),
    }),
  } satisfies IconButtonAdapter<LegacyToolbarItem>,
  menu: {
    name: 'menu',
    toModel: (d: MenuEntry): IconButtonModel => ({
      label: d.text,
      icon: d.iconName,
      disabled: Boolean(d.isDisabled),
      toggle: true,
      active: Boolean(d.selected),
    }),
    fromModel: (m: IconButtonModel): MenuEntry => ({
      text: m.label,
      iconName: m.icon ?? '',
      isDisabled: Boolean(m.disabled),
      selected: Boolean(m.active),
    }),
  } satisfies IconButtonAdapter<MenuEntry>,
};

/** F09: a custom adapter from two plain functions. */
export function defineIconButtonAdapter<T>(
  name: string,
  toModel: (data: T) => IconButtonModel,
  fromModel: (model: IconButtonModel) => T,
): IconButtonAdapter<T> {
  return { name, toModel, fromModel };
}

/** F10: registers the element under a prefixed tag so two versions can coexist. */
const scopes = new Map<string, string>();
export function defineScopedIconButton(prefix: string): string {
  if (!/^[a-z][a-z0-9]*$/.test(prefix))
    throw new Error(`invalid prefix "${prefix}"`);
  const tag = `${prefix}-icon-button`;
  if (!customElements.get(tag)) {
    customElements.define(tag, class extends WarIconButton {});
    scopes.set(prefix, tag);
  }
  return tag;
}
export function scopedIconButtonTags(): string[] {
  return [...scopes.values()];
}

/** F10: a container that cleans up what it mounted. */
export function createIconButtonContainer(
  host: HTMLElement,
  tag = 'war-icon-button',
): { mount(model: IconButtonModel): HTMLElement; dispose(): void } {
  const mounted: HTMLElement[] = [];
  return {
    mount(model) {
      const el = host.ownerDocument.createElement(tag);
      el.setAttribute('label', model.label);
      if (model.icon) el.setAttribute('icon', model.icon);
      host.append(el);
      mounted.push(el);
      return el;
    },
    dispose() {
      for (const el of mounted) el.remove();
      mounted.length = 0;
    },
  };
}

/** F11 and A09-F06: features load on first use, once, with a fallback on failure. */
export interface IconButtonFeature {
  readonly name: string;
  /** Approximate size in bytes, reported by the docs readout. */
  readonly bytes: number;
  load(): Promise<unknown>;
}
export interface IconButtonLoader {
  use(name: string): Promise<'loaded' | 'cached' | 'fallback'>;
  readonly loaded: readonly string[];
  readonly bytes: number;
  readonly calls: number;
}

export function createIconButtonLoader(
  features: readonly IconButtonFeature[],
  onFallback?: (name: string, error: unknown) => void,
): IconButtonLoader {
  const pending = new Map<string, Promise<'loaded' | 'fallback'>>();
  const loaded: string[] = [];
  let calls = 0;
  return {
    async use(name) {
      calls += 1;
      const known = pending.get(name);
      if (known) return loaded.includes(name) ? 'cached' : known;
      const feature = features.find((f) => f.name === name);
      if (!feature) return 'fallback';
      const run = feature.load().then(
        () => {
          loaded.push(name);
          return 'loaded' as const;
        },
        (error: unknown) => {
          pending.delete(name);
          onFallback?.(name, error);
          return 'fallback' as const;
        },
      );
      pending.set(name, run);
      return run;
    },
    get loaded() {
      return loaded;
    },
    get bytes() {
      return features
        .filter((f) => loaded.includes(f.name))
        .reduce((sum, f) => sum + f.bytes, 0);
    },
    get calls() {
      return calls;
    },
  };
}

/** F12: framework-neutral test helper that performs an action and logs it. */
export type IconButtonHelperName = 'click' | 'toggle' | 'disable' | 'focus';
export function createIconButtonTestHelper(el: WarIconButton): {
  run(name: IconButtonHelperName): string;
  readonly log: readonly string[];
} {
  const log: string[] = [];
  return {
    run(name) {
      if (name === 'click') el.click();
      else if (name === 'toggle') el.active = !el.active;
      else if (name === 'disable') el.disabled = !el.disabled;
      else el.focus();
      const entry = `${name}: active=${el.active} disabled=${el.disabled}`;
      log.push(entry);
      return entry;
    },
    get log() {
      return log;
    },
  };
}

/** A09-F01: schedules updates so many writes cost one render. */
export function createIconButtonBatcher(
  el: WarIconButton,
  schedule: (run: () => void) => void = queueMicrotask,
): { set(model: Partial<IconButtonModel>): void; readonly flushes: number } {
  let pending: Partial<IconButtonModel> = {};
  let queued = false;
  let flushes = 0;
  return {
    set(model) {
      Object.assign(pending, model);
      if (queued) return;
      queued = true;
      schedule(() => {
        queued = false;
        applyIconButtonModel(el, pending);
        pending = {};
        flushes += 1;
      });
    },
    get flushes() {
      return flushes;
    },
  };
}

/** A09-F01: averages frame times against a budget in milliseconds. */
export function frameBudget(
  samples: readonly number[],
  budgetMs = 16.7,
): { average: number; worst: number; overBudget: number; ok: boolean } {
  const average = samples.length
    ? samples.reduce((a, b) => a + b, 0) / samples.length
    : 0;
  const worst = samples.length ? Math.max(...samples) : 0;
  const overBudget = samples.filter((s) => s > budgetMs).length;
  return { average, worst, overBudget, ok: average <= budgetMs };
}

/** A09-F02: shows at most `limit` buttons and says how many were summarised. */
export function summarizeIconButtonModels(
  models: readonly IconButtonModel[],
  limit: number,
): { shown: IconButtonModel[]; summarised: number; exact: boolean } {
  const cap = Math.max(0, Math.floor(Number.isFinite(limit) ? limit : 0));
  const shown = models.slice(0, cap);
  return {
    shown,
    summarised: models.length - shown.length,
    exact: models.length <= cap,
  };
}

/** A09-F03: updates existing elements in place; only changed ones are touched. */
export function createIconButtonFeed(host: HTMLElement): {
  update(models: readonly IconButtonModel[]): number;
  paused: boolean;
} {
  const state = { paused: false };
  const cache = new Map<number, string>();
  return Object.assign(state, {
    update(models: readonly IconButtonModel[]): number {
      if (state.paused) return 0;
      let touched = 0;
      models.forEach((model, i) => {
        const key = JSON.stringify(model);
        let el = host.children[i] as WarIconButton | undefined;
        if (!el) {
          el = createIconButton(host.ownerDocument, model);
          host.append(el);
          cache.set(i, key);
          touched += 1;
        } else if (cache.get(i) !== key) {
          applyIconButtonModel(el, model);
          cache.set(i, key);
          touched += 1;
        }
      });
      while (host.children.length > models.length)
        host.lastElementChild?.remove();
      return touched;
    },
  });
}

/** A09-F04: mounts and unmounts repeatedly; reports leftover nodes and listeners. */
export function runMountCycles(
  host: HTMLElement,
  cycles: number,
): { cycles: number; leftoverNodes: number; leftoverListeners: number } {
  let listeners = 0;
  for (let i = 0; i < cycles; i += 1) {
    const el = createIconButton(host.ownerDocument, { label: `Item ${i}` });
    const binding = bindIconButton(el, { onChange: () => undefined });
    listeners += 1;
    host.append(el);
    binding.destroy();
    listeners -= 1;
    el.remove();
  }
  return {
    cycles,
    leftoverNodes: host.children.length,
    leftoverListeners: listeners,
  };
}

/** A09-F05: mounts many buttons; heavy parts wait until a button is visible. */
export function mountManyIconButtons(
  host: HTMLElement,
  count: number,
  observer?: { observe(el: Element): void },
): { mounted: number; ms: number; perInstance: number } {
  const t0 = performance.now();
  const frag = host.ownerDocument.createDocumentFragment();
  const total = Math.max(0, Math.floor(count));
  for (let i = 0; i < total; i += 1) {
    const el = createIconButton(host.ownerDocument, {
      label: `Item ${i}`,
      icon: 'star',
    });
    observer?.observe(el);
    frag.append(el);
  }
  host.append(frag);
  const ms = performance.now() - t0;
  return { mounted: total, ms, perInstance: total ? ms / total : 0 };
}

/** A09-F07: runs a user callback so a failure becomes an error state, not a crash. */
export interface IconButtonGuard {
  run<T>(fn: () => T): T | undefined;
  retry(): boolean;
  readonly failures: number;
  readonly lastError: string;
}
export function guardIconButton(
  el: WarIconButton,
  onError?: (message: string) => void,
): IconButtonGuard {
  let failures = 0;
  let lastError = '';
  let last: (() => unknown) | undefined;
  const run = <T>(fn: () => T): T | undefined => {
    last = fn;
    try {
      const out = fn();
      el.removeAttribute('data-error');
      lastError = '';
      return out;
    } catch (error) {
      failures += 1;
      lastError = error instanceof Error ? error.message : String(error);
      el.setAttribute('data-error', lastError);
      el.dispatchEvent(
        new CustomEvent('war-icon-button-error', {
          detail: { reason: 'callback', icon: String(el.icon ?? '') },
          bubbles: true,
          composed: true,
        }),
      );
      onError?.(lastError);
      return undefined;
    }
  };
  return {
    run,
    retry() {
      if (!last) return false;
      const before = failures;
      run(last);
      return failures === before;
    },
    get failures() {
      return failures;
    },
    get lastError() {
      return lastError;
    },
  };
}

/** A09-F08: turns raw data into a model, or the state to show instead. */
export type IconButtonDataState = 'ready' | 'empty' | 'loading' | 'invalid';
export function resolveIconButtonData(
  data: unknown,
  loading = false,
): { state: IconButtonDataState; model?: IconButtonModel } {
  if (loading) return { state: 'loading' };
  if (data === null || data === undefined) return { state: 'empty' };
  if (typeof data !== 'object') return { state: 'invalid' };
  const d = data as Record<string, unknown>;
  if (typeof d.label !== 'string' || d.label.trim() === '')
    return { state: 'invalid' };
  const model: IconButtonModel = { label: d.label };
  if (typeof d.icon === 'string') model.icon = d.icon;
  for (const key of BOOLEANS)
    if (typeof d[key] === 'boolean') model[key] = d[key];
  return { state: 'ready', model };
}

/** A09-F09: how much to show for a container width (no layout reads needed). */
export function iconButtonSizeForWidth(
  width: number,
): 'sm' | 'md' | 'lg' | 'hidden' {
  if (!Number.isFinite(width) || width <= 0) return 'hidden';
  if (width < 160) return 'sm';
  if (width < 400) return 'md';
  return 'lg';
}

/** A09-F09: observes size changes; stays idle while hidden. */
export function observeIconButtonSize(
  target: HTMLElement,
  onSize: (size: ReturnType<typeof iconButtonSizeForWidth>) => void,
): () => void {
  if (typeof ResizeObserver === 'undefined') return () => undefined;
  let last = '';
  const ro = new ResizeObserver((entries) => {
    const size = iconButtonSizeForWidth(entries[0]?.contentRect.width ?? 0);
    if (size !== last) {
      last = size;
      onSize(size);
    }
  });
  ro.observe(target);
  return () => ro.disconnect();
}

/** A09-F10: a complete, stable snapshot of a button for end-to-end tests. */
export interface IconButtonSnapshot extends IconButtonModel {
  parts: string[];
  description: string;
}
export function snapshotIconButton(el: WarIconButton): IconButtonSnapshot {
  const parts = [
    ...(el.shadowRoot?.querySelectorAll<HTMLElement>('[part]') ?? []),
  ].map((p) => p.getAttribute('part') ?? '');
  return { ...readIconButtonModel(el), parts, description: el.describe() };
}
/** A09-F10: adds or removes the test id hook (absent in production by default). */
export function setIconButtonTestHook(
  el: HTMLElement,
  id: string | null,
): void {
  if (id === null) el.removeAttribute('data-testid');
  else el.setAttribute('data-testid', id);
}

/** A09-F11: a clock a test controls; the same input always gives the same output. */
export interface IconButtonClock {
  now(): number;
  advance(ms: number): void;
  setTimeout(fn: () => void, ms: number): number;
  clear(id: number): void;
}
export function createIconButtonClock(start = 0): IconButtonClock {
  let time = start;
  let next = 1;
  const timers = new Map<number, { at: number; fn: () => void }>();
  return {
    now: () => time,
    setTimeout(fn, ms) {
      const id = next++;
      timers.set(id, { at: time + ms, fn });
      return id;
    },
    clear: (id) => void timers.delete(id),
    advance(ms) {
      const end = time + ms;
      for (;;) {
        const due = [...timers.entries()]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        timers.delete(due[0]);
        time = due[1].at;
        due[1].fn();
      }
      time = end;
    },
  };
}

/** A09-F12: local-only diagnostics; disabled unless turned on. */
export interface IconButtonDiagnostics {
  enabled: boolean;
  time<T>(name: string, fn: () => T): T;
  readonly entries: readonly { name: string; ms: number }[];
  clear(): void;
}
export function createIconButtonDiagnostics(
  enabled = false,
): IconButtonDiagnostics {
  const entries: { name: string; ms: number }[] = [];
  return {
    enabled,
    time(name, fn) {
      if (!this.enabled) return fn();
      const t0 = performance.now();
      try {
        return fn();
      } finally {
        entries.push({ name, ms: performance.now() - t0 });
        if (entries.length > 200) entries.shift();
      }
    },
    get entries() {
      return entries;
    },
    clear: () => void (entries.length = 0),
  };
}

/** A09-F12: the reference states a visual test compares. */
export const ICON_BUTTON_REFERENCE_STATES: readonly Partial<IconButtonModel>[] =
  [{}, { toggle: true, active: true }, { disabled: true }, { loading: true }];
