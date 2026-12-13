import type { WarComboBox } from '@warlockcode/warui';
import {
  ADAPTERS,
  WarComboBoxHarness,
  bindComboBox,
  createWarComboBoxSignals,
  type ComboElement,
  type CreateSignal,
} from '@warlockcode/warui';
import {
  CHANGELOG,
  CODEMODS,
  MIGRATIONS,
  apiRows,
  changesBetween,
  configSource,
  dataset,
  decodeConfig,
  encodeConfig,
  exportProject,
  filterRows,
  migrateConfig,
  requiredBump,
  runCodemod,
  syntaxOf,
  type ApiKind,
  type Profile,
  type Stability,
  type Syntax,
} from './combo-docs.js';
import {
  BENCH_SCENARIOS,
  runBenchmark,
  summarize,
  toCsv,
  toJson,
} from './combo-bench.js';

type Doc = Document;

function el<K extends keyof HTMLElementTagNameMap>(
  doc: Doc,
  tag: K,
  text = '',
): HTMLElementTagNameMap[K] {
  const n = doc.createElement(tag);
  n.textContent = text;
  return n;
}
function btn(doc: Doc, label: string, run: () => void | Promise<void>) {
  const b = el(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', () => void run());
  return b;
}
function pick(
  doc: Doc,
  label: string,
  values: readonly string[],
  on: () => void,
) {
  const s = doc.createElement('select');
  s.setAttribute('aria-label', label);
  for (const v of values) {
    const o = doc.createElement('option');
    o.value = v;
    o.textContent = v;
    s.append(o);
  }
  s.addEventListener('change', on);
  return s;
}
function field(
  doc: Doc,
  label: string,
  value = '',
  on: () => void = () => undefined,
) {
  const i = doc.createElement('input');
  i.setAttribute('aria-label', label);
  i.value = value;
  i.addEventListener('input', on);
  return i;
}
const out = (doc: Doc) => {
  const o = el(doc, 'output');
  o.setAttribute('data-panel', '');
  return o;
};

/** Searchable API table with a "try it" button that applies the option to the live box. */
export function apiPanel(
  doc: Doc,
  box: WarComboBox,
  frameworks = false,
): HTMLElement {
  const wrap = doc.createElement('div');
  const kind = pick(
    doc,
    'Kind',
    ['all', 'option', 'event', 'method', 'slot', 'css var'],
    draw,
  );
  const stab = pick(
    doc,
    'Stability',
    ['all', 'stable', 'experimental', 'deprecated'],
    draw,
  );
  const fw = pick(doc, 'Framework', ['html', 'react', 'vue', 'angular'], draw);
  const search = field(doc, 'Search', '', draw);
  const table = doc.createElement('table');
  const status = out(doc);
  const rows = apiRows();
  function draw() {
    const shown = filterRows(rows, {
      kind: kind.value as ApiKind | 'all',
      stability: stab.value as Stability | 'all',
      search: search.value,
    }).slice(0, 60);
    table.replaceChildren(
      ...shown.map((r) => {
        const tr = doc.createElement('tr');
        for (const t of [
          r.kind,
          r.name,
          r.type,
          frameworks ? syntaxOf(r, fw.value as Syntax) : r.default,
          r.stability,
          `@since ${r.since}`,
        ])
          tr.insertCell().textContent = t;
        if (r.kind === 'option')
          tr.insertCell().append(
            btn(doc, 'Try it', () => {
              const prop = r.name.replace(/-([a-z])/g, (_, c: string) =>
                c.toUpperCase(),
              );
              const current = (box as unknown as Record<string, unknown>)[prop];
              if (typeof current === 'boolean')
                (box as unknown as Record<string, unknown>)[prop] = !current;
              else
                box.setAttribute(
                  r.name,
                  r.default.replace(/^'|'$/g, '') || '1',
                );
              status.textContent = `${r.name} applied`;
            }),
          );
        return tr;
      }),
    );
    status.textContent = `${shown.length} of ${filterRows(rows, { kind: kind.value as ApiKind | 'all', stability: stab.value as Stability | 'all', search: search.value }).length} rows`;
  }
  draw();
  wrap.append(kind, stab, ...(frameworks ? [fw] : []), search, status, table);
  return wrap;
}

const BASE = [
  ['placeholder', ''],
  ['multiple', false],
  ['clearable', false],
  ['disabled', false],
  ['size', 'md'],
] as const;

/** Playground: controls, synchronized source, share URL, dataset presets, export. */
export function playgroundPanel(
  doc: Doc,
  box: WarComboBox,
  full = false,
): HTMLElement {
  const wrap = doc.createElement('div');
  const placeholder = field(doc, 'placeholder', '', apply);
  const toggles = new Map<string, HTMLInputElement>();
  for (const name of ['multiple', 'clearable', 'disabled']) {
    const c = doc.createElement('input');
    c.type = 'checkbox';
    c.setAttribute('aria-label', name);
    c.addEventListener('change', apply);
    toggles.set(name, c);
  }
  const size = pick(doc, 'size', ['sm', 'md', 'lg'], apply);
  size.value = 'md';
  const adapter = pick(
    doc,
    'Adapter',
    ['html', 'react', 'vue', 'angular'],
    apply,
  );
  const preset = pick(
    doc,
    'Dataset',
    ['small', 'large', 'grouped', 'rich'],
    apply,
  );
  const source = el(doc, 'pre');
  source.setAttribute('data-source', '');
  const url = out(doc);
  const current = (): Record<string, string | boolean> => ({
    placeholder: placeholder.value,
    multiple: toggles.get('multiple')!.checked,
    clearable: toggles.get('clearable')!.checked,
    disabled: toggles.get('disabled')!.checked,
    size: size.value,
    preset: preset.value,
  });
  function apply() {
    const c = current();
    box.placeholder = String(c.placeholder);
    box.multiple = c.multiple === true;
    box.clearable = c.clearable === true;
    box.disabled = c.disabled === true;
    box.setAttribute('size', String(c.size));
    const data = dataset(preset.value as 'small');
    if (preset.value === 'grouped') {
      box.textField = 'name';
      box.groupBy = 'group';
    } else if (preset.value === 'rich') {
      box.textField = 'name';
      box.groupBy = undefined;
      box.badgeField = 'status';
    } else {
      box.textField = '';
      box.groupBy = undefined;
    }
    box.options = data;
    const config = Object.entries(c).filter(
      ([k, v]) => k !== 'preset' && v !== '' && v !== false,
    ) as [string, string | boolean][];
    source.textContent = configSource(
      adapter.value as Syntax,
      config,
      full ? {} : { size: 'md' },
      { full },
    );
    url.textContent = `#${encodeConfig(c)}`;
  }
  const hash = doc.defaultView?.location.hash.slice(1) ?? '';
  const saved = hash ? decodeConfig(hash) : undefined;
  if (saved) {
    placeholder.value = String(saved.placeholder ?? '');
    for (const [k, c] of toggles) c.checked = saved[k] === true;
    size.value = String(saved.size ?? 'md');
    preset.value = String(saved.preset ?? 'small');
  }
  apply();
  wrap.append(
    placeholder,
    ...[...toggles.values()],
    size,
    preset,
    adapter,
    btn(doc, 'Reset to defaults', () => {
      placeholder.value = '';
      for (const c of toggles.values()) c.checked = false;
      size.value = 'md';
      preset.value = 'small';
      apply();
    }),
    btn(doc, 'Copy share URL', async () => {
      await doc.defaultView?.navigator.clipboard?.writeText(
        url.textContent ?? '',
      );
    }),
    btn(doc, 'Download project', () => {
      const files = exportProject(
        adapter.value as Syntax,
        Object.entries(current()) as [string, string | boolean][],
      );
      const a = doc.createElement('a');
      a.download = Object.keys(files)[0] ?? 'project.txt';
      a.href = `data:text/plain;charset=utf-8,${encodeURIComponent(Object.values(files).join('\n\n'))}`;
      a.click();
    }),
    source,
    url,
  );
  void BASE;
  return wrap;
}

/** Every canonical visual state, each in its own tile. */
export function galleryPanel(doc: Doc): HTMLElement {
  const grid = doc.createElement('div');
  const states: [string, (b: WarComboBox) => void][] = [
    ['closed', () => undefined],
    ['open', (b) => b.show()],
    ['selected', (b) => (b.value = 'Apple')],
    [
      'multi chips',
      (b) => {
        b.multiple = true;
        b.values = ['Apple', 'Banana'];
      },
    ],
    [
      'overflow chips',
      (b) => {
        b.multiple = true;
        b.maxChips = 1;
        b.values = ['Apple', 'Banana', 'Cherry'];
      },
    ],
    ['loading', (b) => (b.statusMessage = 'Loading…')],
    ['empty', (b) => (b.options = [])],
    [
      'error',
      (b) => {
        b.required = true;
        b.errorMessage = 'Required';
      },
    ],
    ['disabled', (b) => (b.disabled = true)],
    [
      'grouped',
      (b) => {
        b.options = [
          { name: 'Apple', g: 'A' },
          { name: 'Beet', g: 'B' },
        ];
        b.textField = 'name';
        b.groupBy = 'g';
      },
    ],
  ];
  for (const [name, setup] of states) {
    const tile = doc.createElement('figure');
    const box = doc.createElement('war-combo-box') as WarComboBox;
    box.options = ['Apple', 'Banana', 'Cherry'];
    box.label = name;
    box.setAttribute('test-mode', '');
    setup(box);
    tile.append(box, el(doc, 'figcaption', name));
    tile.setAttribute('data-state', name);
    grid.append(tile);
  }
  return grid;
}

export function migrationPanel(doc: Doc, box: WarComboBox): HTMLElement {
  const wrap = doc.createElement('div');
  const profile = pick(doc, 'Source profile', Object.keys(MIGRATIONS), draw);
  const legacy = doc.createElement('textarea');
  legacy.setAttribute('aria-label', 'Legacy config');
  legacy.value = '{"isMulti": true, "allowClear": true}';
  legacy.addEventListener('input', draw);
  const table = doc.createElement('table');
  const result = el(doc, 'pre');
  result.setAttribute('data-source', '');
  function draw() {
    table.replaceChildren(
      ...MIGRATIONS[profile.value as Profile].map((m) => {
        const tr = doc.createElement('tr');
        tr.insertCell().textContent = m.from;
        tr.insertCell().textContent = m.to;
        tr.insertCell().textContent = m.note ?? '';
        return tr;
      }),
    );
    const r = migrateConfig(profile.value as Profile, legacy.value);
    result.textContent =
      r.error ??
      `${configSource('html', r.attributes)}${r.unmapped.length ? `\nNo equivalent: ${r.unmapped.join(', ')}` : ''}`;
    if (!r.error) {
      for (const [k, v] of r.attributes) {
        const prop = k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
        (box as unknown as Record<string, unknown>)[prop] = v;
      }
    }
  }
  draw();
  wrap.append(profile, legacy, table, result);
  return wrap;
}

export function codemodPanel(doc: Doc): HTMLElement {
  const wrap = doc.createElement('div');
  const select = pick(
    doc,
    'Codemod',
    CODEMODS.map((c) => c.id),
    draw,
  );
  const input = doc.createElement('textarea');
  input.setAttribute('aria-label', 'Input');
  input.value =
    '<war-combo-box items="a,b" show-clear></war-combo-box>\n<war-combo-box selected-item="a"></war-combo-box>';
  input.addEventListener('input', draw);
  const output = el(doc, 'pre');
  const report = el(doc, 'pre');
  const diff = el(doc, 'pre');
  function draw() {
    const r = runCodemod(select.value, input.value);
    output.textContent = r.output;
    report.textContent =
      r.changes.map((c) => `${c.rule}: ${c.count}`).join('\n') || 'No changes';
    diff.textContent = r.diff
      .map((d) => `L${d.line}\n- ${d.before}\n+ ${d.after}`)
      .join('\n');
  }
  draw();
  wrap.append(
    select,
    input,
    output,
    report,
    diff,
    btn(doc, 'Copy CLI command', async () => {
      await doc.defaultView?.navigator.clipboard?.writeText(
        `npx warui-codemod ${select.value} --dry-run src`,
      );
    }),
  );
  return wrap;
}

export function changelogPanel(doc: Doc): HTMLElement {
  const wrap = doc.createElement('div');
  const versions = [...new Set(CHANGELOG.map((c) => c.version))];
  const from = pick(doc, 'From version', ['0.0.0', ...versions], draw);
  const to = pick(doc, 'To version', versions, draw);
  to.value = versions.at(-1)!;
  const type = pick(
    doc,
    'Change type',
    ['all', 'added', 'changed', 'deprecated', 'removed', 'fixed', 'security'],
    draw,
  );
  const list = doc.createElement('ul');
  const bump = out(doc);
  function draw() {
    const rows = changesBetween(from.value, to.value, {
      type: type.value as 'all',
    });
    list.replaceChildren(
      ...rows.map((r) =>
        el(doc, 'li', `${r.version} ${r.type} ${r.api}: ${r.text}`),
      ),
    );
    bump.textContent = `Required bump: ${requiredBump(rows)}`;
  }
  draw();
  wrap.append(from, to, type, bump, list);
  return wrap;
}

export function benchmarkPanel(doc: Doc): HTMLElement {
  const wrap = doc.createElement('div');
  const ids = BENCH_SCENARIOS.map((s) => s.id);
  const seed = field(doc, 'Seed', '42');
  const runs = field(doc, 'Runs', '3');
  const scale = pick(
    doc,
    'Dataset size',
    ['0.01', '0.1', '1'],
    () => undefined,
  );
  const table = el(doc, 'pre');
  table.setAttribute('data-bench', '');
  let rows: ReturnType<typeof runBenchmark> = [];
  wrap.append(
    el(doc, 'p', `Scenarios: ${ids.join(', ')}`),
    seed,
    runs,
    scale,
    btn(doc, 'Run', () => {
      rows = runBenchmark(
        ids,
        Math.max(1, Number(runs.value) || 1),
        Number(seed.value) || 1,
        Number(scale.value),
      );
      table.textContent = JSON.stringify(summarize(rows), null, 2);
    }),
    btn(doc, 'Export JSON', () => {
      table.textContent = toJson(rows);
    }),
    btn(doc, 'Export CSV', () => {
      table.textContent = toCsv(rows);
    }),
    table,
  );
  return wrap;
}

export const FEATURES = {
  core: ['combo-box', 'war-combo-box'],
  headless: ['combo-box', 'combo-headless'],
  'worker-filter': ['combo-box', 'combo-filter'],
  fuzzy: ['combo-box', 'combo-filter'],
  bindings: ['combo-box', 'combo-bindings'],
  harness: ['combo-box', 'combo-harness'],
  transfer: ['combo-box', 'combo-transfer'],
} as const;

export function importSnippet(
  selected: readonly (keyof typeof FEATURES)[],
): string {
  return [
    ...new Set(
      selected.map(
        (f) =>
          `import '@warlockcode/warui/components/${FEATURES[f][0]}/${FEATURES[f][1]}';`,
      ),
    ),
  ].join('\n');
}

export function budgetPanel(
  doc: Doc,
  sizes:
    | Record<string, { initial: { min: number; gzip: number; brotli: number } }>
    | undefined,
): HTMLElement {
  const wrap = doc.createElement('div');
  const boxes = new Map<string, HTMLInputElement>();
  const comp = pick(doc, 'Compression', ['gzip', 'brotli'], draw);
  const table = el(doc, 'pre');
  table.setAttribute('data-bundle-report', '');
  const snippet = el(doc, 'pre');
  for (const name of Object.keys(FEATURES)) {
    const label = doc.createElement('label');
    const c = doc.createElement('input');
    c.type = 'checkbox';
    c.checked = name === 'core';
    c.addEventListener('change', draw);
    boxes.set(name, c);
    label.append(c, ` ${name}`);
    wrap.append(label);
  }
  function draw() {
    const chosen = [...boxes]
      .filter(([, c]) => c.checked)
      .map(([n]) => n as keyof typeof FEATURES);
    snippet.textContent = importSnippet(chosen);
    table.textContent = sizes
      ? chosen
          .map(
            (n) =>
              `${n.padEnd(14)} ${((sizes[n]?.initial[comp.value as 'gzip'] ?? 0) / 1024).toFixed(1)} kB ${comp.value}`,
          )
          .join('\n')
      : 'Sizes are generated by the docs build (scripts/measure-bundles.mjs).';
  }
  draw();
  wrap.append(comp, table, snippet);
  return wrap;
}

type Row = {
  id: string;
  interaction: string;
  expected: string;
  popup: 'listbox' | 'grid' | 'tree';
  keys: string[];
  status: 'pending';
  readers: string;
};

export const SR_MATRIX: readonly Row[] = [
  {
    id: 'open',
    interaction: 'Open the popup with ArrowDown',
    expected:
      '"Country, combo box, collapsed" then "expanded, 3 results available"',
    popup: 'listbox',
    keys: ['ArrowDown'],
    status: 'pending',
    readers:
      'NVDA+Firefox, NVDA+Chrome, JAWS+Chrome, JAWS+Edge, VoiceOver macOS Safari, VoiceOver iOS Safari, TalkBack Chrome',
  },
  {
    id: 'highlight',
    interaction: 'Move the highlight',
    expected: 'The option name, "1 of 3"',
    popup: 'listbox',
    keys: ['ArrowDown', 'ArrowDown'],
    status: 'pending',
    readers:
      'NVDA+Firefox, JAWS+Chrome, VoiceOver macOS Safari, TalkBack Chrome',
  },
  {
    id: 'select',
    interaction: 'Choose with Enter',
    expected: '"selected" and the field value',
    popup: 'listbox',
    keys: ['ArrowDown', 'ArrowDown', 'Enter'],
    status: 'pending',
    readers: 'NVDA+Chrome, JAWS+Edge, VoiceOver macOS Safari',
  },
  {
    id: 'grid-cell',
    interaction: 'Move between cells in the grid popup',
    expected: 'Column header and cell text',
    popup: 'grid',
    keys: ['ArrowDown', 'ArrowRight'],
    status: 'pending',
    readers: 'NVDA+Firefox, JAWS+Chrome',
  },
  {
    id: 'tree-expand',
    interaction: 'Expand a tree node',
    expected: '"expanded", level and position',
    popup: 'tree',
    keys: ['ArrowDown', 'ArrowRight'],
    status: 'pending',
    readers: 'NVDA+Firefox, VoiceOver macOS Safari',
  },
];

/** The matrix, with a button that configures the live box for a row and plays its keys. */
export function srMatrixPanel(doc: Doc, box: WarComboBox): HTMLElement {
  const wrap = doc.createElement('div');
  const popup = pick(
    doc,
    'Popup variant',
    ['all', 'listbox', 'grid', 'tree'],
    draw,
  );
  const status = pick(
    doc,
    'Status',
    ['all', 'pending', 'pass', 'partial', 'fail'],
    draw,
  );
  const table = doc.createElement('table');
  const log = out(doc);
  async function run(row: Row) {
    box.popupType = row.popup;
    if (row.popup === 'grid') {
      box.columns = [
        { field: 'name', header: 'Name' },
        { field: 'email', header: 'Email' },
      ];
      box.options = [
        { name: 'Ana', email: 'ana@example.com' },
        { name: 'Ben', email: 'ben@example.com' },
      ];
      box.textField = 'name';
    } else if (row.popup === 'tree') {
      box.options = [{ name: 'Europe', children: [{ name: 'Portugal' }] }];
      box.textField = 'name';
    } else box.options = ['Austria', 'Brazil', 'Canada'];
    await box.updateComplete;
    const input = box.shadowRoot?.querySelector('input');
    for (const key of row.keys) {
      input?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
      );
      await box.updateComplete;
    }
    log.textContent = `${row.interaction}: aria-expanded=${input?.getAttribute('aria-expanded')}, activedescendant=${input?.getAttribute('aria-activedescendant') ?? 'none'}`;
  }
  function draw() {
    table.replaceChildren(
      ...SR_MATRIX.filter(
        (r) =>
          (popup.value === 'all' || r.popup === popup.value) &&
          (status.value === 'all' || r.status === status.value),
      ).map((r) => {
        const tr = doc.createElement('tr');
        for (const t of [r.interaction, r.expected, r.readers, r.status])
          tr.insertCell().textContent = t;
        tr.insertCell().append(btn(doc, 'Run interaction', () => run(r)));
        return tr;
      }),
    );
  }
  draw();
  wrap.append(
    el(
      doc,
      'p',
      'Verification status is "pending" until each pairing has been tested by a person with that screen reader; nothing here is claimed as verified.',
    ),
    popup,
    status,
    table,
    log,
  );
  return wrap;
}

/** The same config through every binding style, with an event log under each panel. */
export function parityPanel(doc: Doc): HTMLElement {
  const wrap = doc.createElement('div');
  const logs = new Map<string, string[]>();
  const diff = out(doc);
  const stage = doc.createElement('div');
  const names = [
    ...ADAPTERS.map((a) => a.name),
    'Svelte action',
    'Solid signals',
  ];
  const mounted: { name: string; box: WarComboBox }[] = [];
  const watch = (name: string, box: WarComboBox) => {
    logs.set(name, []);
    for (const t of ['war-change', 'war-filter-change'])
      box.addEventListener(t, (e) =>
        logs
          .get(name)!
          .push(
            `${t.slice(4)}:${JSON.stringify((e as CustomEvent<{ value?: unknown; query?: string }>).detail.value ?? (e as CustomEvent<{ query?: string }>).detail.query)}`,
          ),
      );
  };
  async function mount() {
    stage.replaceChildren();
    mounted.length = 0;
    for (const a of ADAPTERS) {
      const box = await a.mount(
        { options: ['Alpha', 'Beta', 'Gamma'], label: 'Fruit' },
        stage,
      );
      mounted.push({ name: a.name, box });
    }
    for (const kind of ['Svelte action', 'Solid signals']) {
      const box = doc.createElement('war-combo-box') as WarComboBox;
      box.options = ['Alpha', 'Beta', 'Gamma'];
      box.label = 'Fruit';
      stage.append(box);
      await box.updateComplete;
      if (kind === 'Svelte action')
        bindComboBox(box as unknown as ComboElement, {});
      else {
        const create: CreateSignal = <T>(v: T) => {
          let x = v;
          return [() => x, (n: T) => void (x = n)];
        };
        createWarComboBoxSignals(box as unknown as ComboElement, create);
      }
      mounted.push({ name: kind, box });
    }
    for (const m of mounted) watch(m.name, m.box);
  }
  async function replay() {
    await mount();
    for (const m of mounted) {
      const h = WarComboBoxHarness.find(m.box);
      await h.type('a');
      await h.selectByLabel('Alpha');
    }
    const reference = logs.get(names[0]!)!.join('|');
    diff.textContent = names
      .map(
        (n) =>
          `${n}: ${logs.get(n)!.join(' ')} ${logs.get(n)!.join('|') === reference ? '(same)' : '(DIFFERENT)'}`,
      )
      .join('\n');
  }
  wrap.append(btn(doc, 'Replay the scripted interaction', replay), diff, stage);
  return wrap;
}
