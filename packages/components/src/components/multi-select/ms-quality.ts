/** Quality and conformance helpers for WarMultiSelect (pure, DOM-read only). */

export interface MultiSelectTransitionRow {
  state: string;
  event: string;
  to: string;
}

export interface MultiSelectTransitionTable {
  schemaVersion: 1;
  states: string[];
  events: string[];
  rows: MultiSelectTransitionRow[];
}

/** State, event and target rows of the field machine for the enabled features. */
export function multiSelectTransitionTable(flags: {
  searchable?: boolean;
  maxSelected?: boolean;
  creatable?: boolean;
}): MultiSelectTransitionTable {
  const rows: MultiSelectTransitionRow[] = [
    { state: 'idle', event: 'FOCUS', to: 'focused' },
    { state: 'focused', event: 'OPEN', to: 'open' },
    { state: 'focused', event: 'BLUR', to: 'idle' },
    { state: 'open', event: 'SELECT', to: 'open' },
    { state: 'open', event: 'CLOSE', to: 'focused' },
    { state: 'open', event: 'BLUR', to: 'idle' },
  ];
  if (flags.searchable !== false) {
    rows.push({ state: 'focused', event: 'TYPE', to: 'open' });
    rows.push({ state: 'open', event: 'TYPE', to: 'loading' });
    rows.push({ state: 'loading', event: 'LOAD_OK', to: 'open' });
    rows.push({ state: 'loading', event: 'LOAD_FAIL', to: 'open' });
  }
  if (flags.maxSelected)
    rows.push({ state: 'open', event: 'LIMIT_REACHED', to: 'open' });
  if (flags.creatable)
    rows.push({ state: 'open', event: 'CREATE', to: 'open' });
  return {
    schemaVersion: 1,
    states: [...new Set(rows.flatMap((r) => [r.state, r.to]))],
    events: [...new Set(rows.map((r) => r.event))],
    rows,
  };
}

/** Bounded transcript of announcements for screen reader tests. */
export class MultiSelectAnnouncementLog {
  private readonly items: { text: string; at: number }[] = [];
  constructor(public limit = 200) {}
  add(text: string, at = Date.now()): void {
    if (text === '') return;
    this.items.push({ text, at });
    while (this.items.length > this.limit) this.items.shift();
  }
  get entries(): readonly { text: string; at: number }[] {
    return this.items;
  }
  clear(): void {
    this.items.length = 0;
  }
  export(): string {
    return JSON.stringify(this.items);
  }
}

export interface MultiSelectAuditIssue {
  rule: string;
  message: string;
}

/** Structural accessibility checks of a rendered field (not a replacement for axe). */
export function multiSelectAuditA11y(
  root: ParentNode,
  label?: string,
): MultiSelectAuditIssue[] {
  const out: MultiSelectAuditIssue[] = [];
  const input = root.querySelector('[role=combobox]');
  if (!input)
    out.push({
      rule: 'combobox-role',
      message: 'no element with role=combobox',
    });
  else {
    if (!input.hasAttribute('aria-expanded'))
      out.push({
        rule: 'aria-expanded',
        message: 'combobox lacks aria-expanded',
      });
    if (!input.hasAttribute('aria-controls'))
      out.push({
        rule: 'aria-controls',
        message: 'combobox lacks aria-controls',
      });
    if (!input.getAttribute('aria-label') && !label)
      out.push({
        rule: 'accessible-name',
        message: 'combobox has no accessible name',
      });
  }
  const list = root.querySelector('[role=listbox]');
  if (list) {
    if (list.getAttribute('aria-multiselectable') !== 'true')
      out.push({
        rule: 'aria-multiselectable',
        message: 'listbox is not aria-multiselectable',
      });
    root.querySelectorAll('[role=option]').forEach((o, i) => {
      if (!o.hasAttribute('aria-selected'))
        out.push({
          rule: 'option-selected',
          message: `option ${i} lacks aria-selected`,
        });
    });
  }
  root.querySelectorAll('button').forEach((b, i) => {
    if (!b.getAttribute('aria-label') && !(b.textContent ?? '').trim())
      out.push({ rule: 'button-name', message: `button ${i} has no name` });
  });
  return out;
}

/** Names of the visual states the gallery renders. */
export const MULTI_SELECT_STATE_CATALOG: readonly string[] = [
  'empty',
  'placeholder',
  'filled',
  'overflow',
  'focused',
  'open',
  'disabled',
  'readonly',
  'invalid',
  'loading',
  'max-reached',
];

/** Expands text by a ratio and wraps it, to expose clipping and hard-coded strings. */
export function multiSelectPseudoLocalize(text: string, expand = 0.4): string {
  const map: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
    A: 'Á',
    E: 'É',
    I: 'Í',
    O: 'Ó',
    U: 'Ú',
  };
  const body = [...text].map((c) => map[c] ?? c).join('');
  const pad = '~'.repeat(Math.ceil(text.length * expand));
  return `[${body}${pad}]`;
}

export interface MultiSelectSelfCheckItem {
  feature: string;
  supported: boolean;
}

/** Browser features the field relies on, read from the current runtime. */
export function multiSelectSelfCheck(
  win: Partial<Window> & {
    CSS?: { supports?: (q: string) => boolean };
  } = globalThis as never,
): MultiSelectSelfCheckItem[] {
  const has = (k: string): boolean => k in win;
  return [
    { feature: 'customElements', supported: has('customElements') },
    { feature: 'ResizeObserver', supported: has('ResizeObserver') },
    { feature: 'IntersectionObserver', supported: has('IntersectionObserver') },
    { feature: 'matchMedia', supported: has('matchMedia') },
    {
      feature: 'adoptedStyleSheets',
      supported:
        typeof CSSStyleSheet !== 'undefined' &&
        'replaceSync' in CSSStyleSheet.prototype,
    },
    { feature: 'visualViewport', supported: has('visualViewport') },
  ];
}

export interface MultiSelectConformanceCheck {
  name: string;
  ok: boolean;
  detail?: string;
}

/** Checks a mounted renderer against the field contract; the caller supplies the mounted element. */
export function multiSelectConformance(
  el: HTMLElement & { options: unknown; value: unknown },
): MultiSelectConformanceCheck[] {
  const root = el.shadowRoot;
  const checks: MultiSelectConformanceCheck[] = [];
  checks.push({ name: 'has shadow root', ok: root !== null });
  const issues = root
    ? multiSelectAuditA11y(root, el.getAttribute('label') ?? undefined)
    : [];
  checks.push({
    name: 'accessibility structure',
    ok: issues.length === 0,
    detail: issues.map((i) => i.rule).join(','),
  });
  checks.push({
    name: 'exposes parts',
    ok: (root?.querySelectorAll('[part]').length ?? 0) > 0,
  });
  checks.push({
    name: 'chip labels in parts',
    ok: Array.isArray(el.value)
      ? (root?.querySelectorAll('[part~=chip]').length ?? 0) === el.value.length
      : true,
  });
  return checks;
}

/** Dispatches a tap (down and up without movement) on an element. */
export function multiSelectTap(
  target: Element,
  pointerType: 'mouse' | 'touch' | 'pen' = 'touch',
): void {
  const init = {
    bubbles: true,
    composed: true,
    pointerType,
    clientX: 1,
    clientY: 1,
  };
  target.dispatchEvent(new PointerEvent('pointerdown', init));
  target.dispatchEvent(new PointerEvent('pointerup', init));
  target.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
}

/** Dispatches a drag of dy px on the list, as a scroll gesture. */
export function multiSelectScrollGesture(
  list: HTMLElement,
  dy: number,
  pointerType: 'touch' | 'pen' = 'touch',
): void {
  const base = { bubbles: true, composed: true, pointerType };
  list.dispatchEvent(
    new PointerEvent('pointerdown', { ...base, clientX: 1, clientY: 100 }),
  );
  list.dispatchEvent(
    new PointerEvent('pointermove', { ...base, clientX: 1, clientY: 100 - dy }),
  );
  list.dispatchEvent(
    new PointerEvent('pointercancel', {
      ...base,
      clientX: 1,
      clientY: 100 - dy,
    }),
  );
  list.scrollTop += dy;
}
