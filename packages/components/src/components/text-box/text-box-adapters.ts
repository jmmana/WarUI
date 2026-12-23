// TEXT-A13-F08/F12/F13/F14: framework form integration shape
export interface WarTextBoxFieldEvent {
  target: { name: string; value: string };
  type: string;
}

export function warTextBoxFieldEvent(
  name: string,
  detail: { value: string },
  type = 'change',
): WarTextBoxFieldEvent {
  return { target: { name, value: detail.value }, type };
}

/** Binds `war-value-change` to a setter and returns the disposer (Svelte action / Vue directive shape). */
export function warTextBoxBindValue(
  el: EventTarget & { value?: string },
  set: (value: string) => void,
): { update(value: string): void; destroy(): void } {
  let applying = false;
  const handler = (e: Event): void => {
    if (!applying) set((e as CustomEvent<{ value: string }>).detail.value);
  };
  el.addEventListener('war-value-change', handler);
  return {
    update(value) {
      if (el.value !== value) {
        applying = true;
        el.value = value;
        applying = false;
      }
    },
    destroy() {
      el.removeEventListener('war-value-change', handler);
    },
  };
}

export function warTextBoxFormState(initial: Record<string, string>) {
  const values = { ...initial };
  const touched = new Set<string>();
  const errors: Record<string, string> = {};
  return {
    values,
    touched,
    errors,
    change(name: string, value: string) {
      values[name] = value;
    },
    blur(name: string) {
      touched.add(name);
    },
    validate(rules: Record<string, (v: string) => string>) {
      for (const [k, rule] of Object.entries(rules)) {
        const m = rule(values[k] ?? '');
        if (m) errors[k] = m;
        else delete errors[k];
      }
      return Object.keys(errors).length === 0;
    },
    dirty: () => Object.keys(values).filter((k) => values[k] !== initial[k]),
    visibleErrors: () =>
      Object.fromEntries(
        Object.entries(errors).filter(([k]) => touched.has(k)),
      ),
    reset() {
      Object.assign(values, initial);
      touched.clear();
      for (const k of Object.keys(errors)) delete errors[k];
    },
  };
}

// TEXT-A13-F11: adapter type snippets
export type WarTextBoxAdapter =
  'react' | 'angular' | 'vue' | 'svelte' | 'blazor';

export function warTextBoxTypeSnippet(
  adapter: WarTextBoxAdapter,
  wrong: boolean,
): { code: string; diagnostic: string | null } {
  const value = wrong ? '42' : "'Ada'";
  const code: Record<WarTextBoxAdapter, string> = {
    react: `<WarTextBox label="Name" value={${value}} />`,
    angular: `<war-text-box-angular label="Name" [value]="${value}" />`,
    vue: `<WarTextBox label="Name" :value="${value}" />`,
    svelte: `<WarTextBox label="Name" value={${value}} />`,
    blazor: `<WarTextBox Label="Name" Value="@(${value})" />`,
  };
  return {
    code: code[adapter],
    diagnostic: wrong
      ? `Type 'number' is not assignable to type 'string'.`
      : null,
  };
}

// TEXT-A13-F19: SSR hydration with early input
export function warTextBoxPreserveEarlyInput(
  el: { value: string },
  typedBeforeHydration: string,
  policy: 'adopt-dom' | 'prefer-state' = 'adopt-dom',
): string {
  if (policy === 'adopt-dom' && typedBeforeHydration !== '')
    el.value = typedBeforeHydration;
  return el.value;
}

// TEXT-A13-F21: conformance scenario diff
export interface WarTextBoxScenarioResult {
  adapter: string;
  events: readonly string[];
  value: string;
}

export function warTextBoxScenarioDiff(
  results: readonly WarTextBoxScenarioResult[],
): { adapter: string; difference: string }[] {
  const [ref, ...rest] = results;
  if (!ref) return [];
  const out: { adapter: string; difference: string }[] = [];
  for (const r of rest) {
    if (r.value !== ref.value)
      out.push({
        adapter: r.adapter,
        difference: `value ${JSON.stringify(r.value)} != ${JSON.stringify(ref.value)}`,
      });
    else {
      const i = ref.events.findIndex((e, k) => e !== r.events[k]);
      if (i >= 0 || r.events.length !== ref.events.length)
        out.push({
          adapter: r.adapter,
          difference: `event[${Math.max(i, 0)}] ${r.events[Math.max(i, 0)] ?? 'missing'} != ${ref.events[Math.max(i, 0)] ?? 'missing'}`,
        });
    }
  }
  return out;
}

// TEXT-A14-F08: paste/composition recipe
export function warTextBoxPasteRecipe(
  current: string,
  pasted: string,
  options: { maxLength?: number; trim?: boolean } = {},
): { value: string; truncated: boolean } {
  const text = options.trim ? pasted.trim() : pasted;
  const room =
    options.maxLength === undefined
      ? text.length
      : Math.max(0, options.maxLength - current.length);
  return {
    value: current + text.slice(0, room),
    truncated: text.length > room,
  };
}

/** Collapses composition updates: the value change is only reported after compositionend. */
export function warTextBoxCompositionLog(
  steps: readonly { type: 'start' | 'update' | 'end'; data?: string }[],
): string[] {
  const log: string[] = [];
  let composing = false;
  for (const s of steps) {
    if (s.type === 'start') {
      composing = true;
      log.push('compositionstart');
    } else if (s.type === 'update') log.push('compositionupdate');
    else {
      composing = false;
      log.push('compositionend', `valueChange ${s.data ?? ''}`);
    }
  }
  return composing ? [...log, 'pending'] : log;
}
