import type { WarComboBox } from '@warlockcode/warui';
import {
  ADAPTERS,
  AUDIT_STATES,
  ComboRecorder,
  SCENARIOS,
  WarComboBoxHarness,
  WarComboBoxPage,
  CAPABILITIES,
  SUPPORTED_BROWSERS,
  auditCombo,
  defineWarComboBox,
  forceFallback,
  getPlatformCapabilities,
  registeredComboBoxes,
  type Capability,
  domDriver,
  pageObjectCode,
  runScenario,
  selectorsManifest,
  type RunnerAdapter,
  type SelectorStrategy,
} from '@warlockcode/warui';

function el<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  node.textContent = text;
  return node;
}

function option(doc: Document, value: string): HTMLOptionElement {
  const o = doc.createElement('option');
  o.value = value;
  o.textContent = value;
  return o;
}

function button(doc: Document, label: string, run: () => void | Promise<void>) {
  const b = el(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', () => void run());
  return b;
}

/** A console that calls each harness method on the live combo box. */
export function harnessConsole(doc: Document, box: WarComboBox): HTMLElement {
  const wrap = doc.createElement('div');
  const methods = [
    'open',
    'close',
    'type',
    'clearInput',
    'selectByLabel',
    'selectByValue',
    'deselect',
    'getSelectedLabels',
    'getOptions',
    'getActiveOption',
    'isOpen',
    'isDisabled',
    'getErrorText',
  ];
  const pick = doc.createElement('select');
  pick.setAttribute('aria-label', 'Harness method');
  for (const m of methods) pick.append(option(doc, m));
  pick.value = 'selectByLabel';
  const arg = doc.createElement('input');
  arg.setAttribute('aria-label', 'Argument');
  arg.value = 'Japan';
  const out = el(doc, 'output', '');
  out.setAttribute('data-panel', '');
  const code = el(doc, 'pre');
  const show = () => {
    code.textContent = `await harness.${pick.value}(${/^(type|selectBy|deselect)/.test(pick.value) ? JSON.stringify(arg.value) : ''});`;
  };
  pick.addEventListener('change', show);
  arg.addEventListener('input', show);
  show();
  wrap.append(
    pick,
    arg,
    button(doc, 'Run', async () => {
      const harness = WarComboBoxHarness.find(box);
      const fn = (
        harness as unknown as Record<string, (a?: string) => unknown>
      )[pick.value];
      try {
        const result = await fn?.call(harness, arg.value);
        out.textContent = JSON.stringify(result ?? null);
      } catch (error) {
        out.textContent = `error: ${error instanceof Error ? error.message : String(error)}`;
      }
    }),
    code,
    out,
  );
  return wrap;
}

/** Audit panel: runs the rules on the live box and lists the states the CI matrix covers. */
export function auditPanel(doc: Document, box: WarComboBox): HTMLElement {
  const wrap = doc.createElement('div');
  const out = el(doc, 'output');
  out.setAttribute('data-panel', '');
  const run = () => {
    const found = auditCombo(box);
    out.textContent = found.length
      ? found.map((v) => `${v.impact}: ${v.rule} - ${v.message}`).join('\n')
      : '0 violations';
  };
  box.addEventListener('war-change', run);
  box.addEventListener('war-filter-change', run);
  run();
  const list = doc.createElement('ul');
  for (const s of AUDIT_STATES) list.append(el(doc, 'li', s));
  wrap.append(button(doc, 'Run audit', run), out, list);
  return wrap;
}

/** Matrix of shared scenarios by adapter, run against fresh instances. */
export function conformanceMatrix(
  doc: Document,
  box: WarComboBox,
): HTMLElement {
  const table = doc.createElement('table');
  const head = table.createTHead().insertRow();
  head.append(el(doc, 'th', 'Scenario'));
  for (const a of ADAPTERS) head.append(el(doc, 'th', a.name));
  const cells = new Map<string, HTMLTableCellElement>();
  const body = table.createTBody();
  for (const s of SCENARIOS) {
    const row = body.insertRow();
    row.append(el(doc, 'th', `${s.category}: ${s.title}`));
    for (const a of ADAPTERS) {
      const cell = el(doc, 'td', 'not run');
      cells.set(`${a.name}|${s.id}`, cell);
      row.append(cell);
    }
  }
  const wrap = doc.createElement('div');
  const run = async () => {
    const stage = doc.createElement('div');
    stage.hidden = true;
    (box.parentElement ?? doc.body).append(stage);
    for (const a of ADAPTERS)
      for (const s of SCENARIOS) {
        const r = await runScenario(a, s, stage);
        const cell = cells.get(`${a.name}|${s.id}`);
        if (cell) cell.textContent = r.pass ? 'pass' : `fail: ${r.error ?? ''}`;
      }
    stage.remove();
  };
  wrap.append(button(doc, 'Run all', run), table);
  return wrap;
}

/** Recorder bar with generated test code. */
export function recorderPanel(doc: Document, box: WarComboBox): HTMLElement {
  const recorder = new ComboRecorder(box);
  const wrap = doc.createElement('div');
  const steps = el(doc, 'ol');
  const code = el(doc, 'pre');
  const show = () => {
    steps.replaceChildren(
      ...recorder.steps.map((s, i) => {
        const li = el(
          doc,
          'li',
          `${s.kind}${'text' in s ? ` "${s.text}"` : 'label' in s ? ` "${s.label}"` : ''} `,
        );
        li.append(
          button(doc, 'Delete', () => {
            recorder.remove(i);
            show();
          }),
        );
        return li;
      }),
    );
  };
  for (const type of ['click', 'input'])
    box.shadowRoot?.addEventListener(type, () => queueMicrotask(show), true);
  box.addEventListener('war-change', show);
  wrap.append(
    button(doc, 'Record', () => recorder.start()),
    button(doc, 'Stop', () => {
      recorder.stop();
      show();
    }),
    button(doc, 'Export unit test', () => {
      code.textContent = recorder.generate('harness', 'final');
    }),
    button(doc, 'Export page object test', () => {
      code.textContent = recorder.generate('page-object', 'each');
    }),
    steps,
    code,
  );
  return wrap;
}

/** Selector manifest and page-object source per runner. */
export function pageObjectPanel(doc: Document, box: WarComboBox): HTMLElement {
  const wrap = doc.createElement('div');
  const manifest = el(doc, 'pre');
  const code = el(doc, 'pre');
  const strategy = doc.createElement('select');
  strategy.setAttribute('aria-label', 'Selector strategy');
  for (const s of ['test-id', 'role']) strategy.append(option(doc, s));
  const runner = doc.createElement('select');
  runner.setAttribute('aria-label', 'Runner adapter');
  for (const r of ['playwright', 'cypress', 'webdriverio'])
    runner.append(option(doc, r));
  const out = el(doc, 'output');
  out.setAttribute('data-panel', '');
  const show = () => {
    const st = strategy.value as SelectorStrategy;
    manifest.textContent = JSON.stringify(
      selectorsManifest('country', st),
      null,
      2,
    );
    code.textContent = pageObjectCode(
      runner.value as RunnerAdapter,
      'country',
      st,
    );
  };
  strategy.addEventListener('change', show);
  runner.addEventListener('change', show);
  show();
  wrap.append(
    strategy,
    runner,
    button(doc, 'Run with the page object', async () => {
      const page = new WarComboBoxPage(
        domDriver(box),
        'country',
        strategy.value as SelectorStrategy,
      );
      try {
        await page.selectByLabel('Japan');
        out.textContent = JSON.stringify(await page.options());
      } catch (error) {
        out.textContent = `error: ${error instanceof Error ? error.message : String(error)}`;
      }
    }),
    manifest,
    code,
    out,
  );
  return wrap;
}

/** Table of the ids three combo boxes generate, with a button that re-renders them. */
export function idInspector(
  doc: Document,
  box: WarComboBox,
  options: { prefix: string; explicit: string; byKey: boolean },
): HTMLElement {
  const wrap = doc.createElement('div');
  const table = doc.createElement('table');
  const boxes: WarComboBox[] = [box];
  for (let i = 0; i < 2; i += 1) {
    const extra = doc.createElement('war-combo-box') as WarComboBox;
    extra.options = ['Small', 'Medium', 'Large'];
    extra.label = `Size ${i + 2}`;
    boxes.push(extra);
  }
  for (const [i, b] of boxes.entries()) {
    if (options.prefix) b.idPrefix = options.prefix;
    if (i === 1 && options.explicit) b.id = options.explicit;
    if (options.byKey) b.getOptionId = (item) => `key ${String(item)}`;
  }
  wrap.append(...boxes.slice(1));
  const fill = async () => {
    table.replaceChildren();
    for (const [i, b] of boxes.entries()) {
      b.show();
      await b.updateComplete;
      const root = b.shadowRoot;
      const row = table.insertRow();
      row.insertCell().textContent = `box ${i + 1}`;
      row.insertCell().textContent =
        root?.querySelector('[part=listbox]')?.id ?? '';
      row.insertCell().textContent =
        root?.querySelector('[role=option]')?.id ?? '';
    }
  };
  wrap.append(button(doc, 'Re-render and compare ids', fill), table);
  queueMicrotask(() => void fill());
  return wrap;
}

/** Capability table with one force-fallback checkbox per feature. */
export function capabilityTable(doc: Document, box: WarComboBox): HTMLElement {
  const wrap = doc.createElement('div');
  const table = doc.createElement('table');
  const forced = new Set<Capability>();
  const draw = () => {
    forceFallback([...forced]);
    const caps = getPlatformCapabilities();
    table.replaceChildren();
    for (const cap of CAPABILITIES) {
      const row = table.insertRow();
      row.insertCell().textContent = cap;
      row.insertCell().textContent = caps[cap].detected
        ? 'detected'
        : 'missing';
      row.insertCell().textContent = caps[cap].active;
      const cell = row.insertCell();
      const box = doc.createElement('input');
      box.type = 'checkbox';
      box.checked = forced.has(cap);
      box.setAttribute('aria-label', `Force fallback for ${cap}`);
      box.addEventListener('change', () => {
        if (box.checked) forced.add(cap);
        else forced.delete(cap);
        draw();
      });
      cell.append(box);
    }
  };
  draw();
  const out = el(doc, 'output');
  out.setAttribute('data-panel', '');
  const browsers = el(
    doc,
    'p',
    `Supported: ${SUPPORTED_BROWSERS.map((b) => `${b.name} ${b.min}+`).join(', ')}`,
  );
  wrap.append(
    table,
    button(doc, 'Run self-test', async () => {
      const harness = WarComboBoxHarness.find(box);
      await harness.open();
      await harness.selectByLabel(box.options[0] as string);
      out.textContent = `selected: ${harness.getSelectedLabels().join(', ')}`;
    }),
    out,
    browsers,
  );
  return wrap;
}

/** Registry inspector for two simulated builds and a refused name clash. */
export function coexistencePanel(doc: Document): HTMLElement {
  const wrap = doc.createElement('div');
  const out = el(doc, 'output');
  out.setAttribute('data-panel', '');
  const tags = ['mf-v2-combo', 'mf-v3-combo'];
  tags.forEach((tag, i) =>
    defineWarComboBox(tag, { idNamespace: `v${i + 2}` }),
  );
  const mount = () => {
    for (const tag of tags) {
      const box = doc.createElement(tag) as WarComboBox;
      box.options = ['One', 'Two'];
      box.label = tag;
      wrap.append(box);
    }
    out.textContent = JSON.stringify(registeredComboBoxes());
  };
  wrap.append(
    button(doc, 'Mount both builds', mount),
    button(doc, 'Try a clashing tag name', () => {
      out.textContent = JSON.stringify(defineWarComboBox('war-combo-box'));
    }),
    out,
  );
  return wrap;
}
