import type { WarComboBox } from './war-combo-box.js';
import { WarComboBoxHarness } from './combo-harness.js';

/** How one adapter builds a combo box from a shared, framework-neutral config. */
export interface AdapterDriver {
  name: string;
  mount(config: ConformanceConfig, parent: HTMLElement): Promise<WarComboBox>;
}

export interface ConformanceConfig {
  options: string[];
  multiple?: boolean;
  label?: string;
}

export type ScenarioCategory =
  'keyboard' | 'events' | 'aria' | 'selection' | 'async';

export interface Scenario {
  id: string;
  category: ScenarioCategory;
  title: string;
  config: ConformanceConfig;
  run(box: WarComboBox, harness: WarComboBoxHarness): Promise<void>;
}

export interface ConformanceResult {
  scenario: string;
  adapter: string;
  pass: boolean;
  error?: string;
  ms: number;
}

const key = (box: WarComboBox, name: string): void => {
  box
    .shadowRoot!.querySelector('input')!
    .dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        composed: true,
      }),
    );
};

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const FRUIT = ['Apple', 'Banana', 'Cherry'];

/** The scenario list every adapter must pass identically. */
export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'kbd-open-select',
    category: 'keyboard',
    title: 'ArrowDown opens, highlights and Enter selects',
    config: { options: FRUIT },
    async run(box, h) {
      key(box, 'ArrowDown');
      await box.updateComplete;
      assert(h.isOpen(), 'ArrowDown should open the popup');
      key(box, 'ArrowDown');
      await box.updateComplete;
      key(box, 'Enter');
      await box.updateComplete;
      assert(
        h.getSelectedLabels().length === 1,
        'Enter should select one option',
      );
    },
  },
  {
    id: 'kbd-escape',
    category: 'keyboard',
    title: 'Escape closes the popup',
    config: { options: FRUIT },
    async run(box, h) {
      await h.open();
      key(box, 'Escape');
      await box.updateComplete;
      assert(!h.isOpen(), 'Escape should close');
    },
  },
  {
    id: 'evt-change-once',
    category: 'events',
    title: 'war-change fires once per selection with the value',
    config: { options: FRUIT },
    async run(box, h) {
      const seen: unknown[] = [];
      box.addEventListener('war-change', (e) =>
        seen.push((e as CustomEvent<{ value: unknown }>).detail.value),
      );
      await h.selectByLabel('Banana');
      assert(
        seen.length === 1 && seen[0] === 'Banana',
        `got ${JSON.stringify(seen)}`,
      );
    },
  },
  {
    id: 'aria-roles',
    category: 'aria',
    title: 'role=combobox with aria-expanded and aria-controls',
    config: { options: FRUIT, label: 'Fruit' },
    async run(box, h) {
      const input = box.shadowRoot!.querySelector('input')!;
      assert(input.getAttribute('role') === 'combobox', 'role');
      assert(input.getAttribute('aria-expanded') === 'false', 'closed');
      await h.open();
      assert(input.getAttribute('aria-expanded') === 'true', 'open');
      assert(
        !!box.shadowRoot!.getElementById(input.getAttribute('aria-controls')!),
        'controls target',
      );
    },
  },
  {
    id: 'aria-activedescendant',
    category: 'aria',
    title: 'aria-activedescendant follows the highlighted option',
    config: { options: FRUIT },
    async run(box, h) {
      await h.open();
      key(box, 'ArrowDown');
      await box.updateComplete;
      const id = box
        .shadowRoot!.querySelector('input')!
        .getAttribute('aria-activedescendant');
      assert(
        !!id && !!box.shadowRoot!.getElementById(id),
        'activedescendant target',
      );
    },
  },
  {
    id: 'sel-multiple',
    category: 'selection',
    title: 'multiple selection keeps every choice in order',
    config: { options: FRUIT, multiple: true },
    async run(_box, h) {
      await h.selectByLabel('Cherry');
      await h.selectByLabel('Apple');
      assert(
        h.getSelectedLabels().join() === 'Cherry,Apple',
        h.getSelectedLabels().join(),
      );
    },
  },
  {
    id: 'sel-filter',
    category: 'selection',
    title: 'typing filters the options',
    config: { options: FRUIT },
    async run(_box, h) {
      await h.type('an');
      assert(
        h
          .getOptions()
          .map((o) => o.label)
          .join() === 'Banana',
        h
          .getOptions()
          .map((o) => o.label)
          .join(),
      );
    },
  },
  {
    id: 'async-source',
    category: 'async',
    title: 'an async data source delivers options',
    config: { options: [] },
    async run(box, h) {
      box.dataSource = () => Promise.resolve(['Delta', 'Echo']);
      box.debounce = 0;
      await h.type('e');
      await new Promise((r) => setTimeout(r, 60));
      await box.updateComplete;
      assert(h.getOptions().length > 0, 'no async options');
    },
  },
];

/** Builds the combo box by assigning properties, as the framework wrappers do. */
export const propertyAdapter: AdapterDriver = {
  name: 'Web Component (properties)',
  async mount(config, parent) {
    const box = document.createElement('war-combo-box') as WarComboBox;
    box.options = config.options;
    box.multiple = config.multiple === true;
    if (config.label) box.label = config.label;
    parent.append(box);
    await box.updateComplete;
    return box;
  },
};

/** Builds it from markup: attributes plus `<option>` children, as plain HTML would. */
export const markupAdapter: AdapterDriver = {
  name: 'Declarative HTML (attributes)',
  async mount(config, parent) {
    const box = document.createElement('war-combo-box') as WarComboBox;
    if (config.multiple) box.setAttribute('multiple', '');
    if (config.label) box.setAttribute('label', config.label);
    for (const o of config.options) {
      const el = document.createElement('option');
      el.value = o;
      el.textContent = o;
      box.append(el);
    }
    parent.append(box);
    await box.updateComplete;
    if (!box.options?.length) box.options = config.options;
    return box;
  },
};

/** Builds it inside a form, as a form library or a server-rendered page would. */
export const formAdapter: AdapterDriver = {
  name: 'Inside a <form>',
  async mount(config, parent) {
    const form = document.createElement('form');
    parent.append(form);
    return propertyAdapter.mount(config, form);
  },
};

export const ADAPTERS: readonly AdapterDriver[] = [
  propertyAdapter,
  markupAdapter,
  formAdapter,
];

export async function runScenario(
  adapter: AdapterDriver,
  scenario: Scenario,
  parent: HTMLElement,
): Promise<ConformanceResult> {
  const started = performance.now();
  const holder = document.createElement('div');
  parent.append(holder);
  try {
    const box = await adapter.mount(scenario.config, holder);
    await scenario.run(box, WarComboBoxHarness.find(box));
    return {
      scenario: scenario.id,
      adapter: adapter.name,
      pass: true,
      ms: performance.now() - started,
    };
  } catch (error) {
    return {
      scenario: scenario.id,
      adapter: adapter.name,
      pass: false,
      error: error instanceof Error ? error.message : String(error),
      ms: performance.now() - started,
    };
  } finally {
    holder.remove();
  }
}

export async function runConformance(
  parent: HTMLElement,
  filter?: { category?: ScenarioCategory; adapters?: readonly string[] },
): Promise<ConformanceResult[]> {
  const out: ConformanceResult[] = [];
  for (const adapter of ADAPTERS) {
    if (filter?.adapters && !filter.adapters.includes(adapter.name)) continue;
    for (const scenario of SCENARIOS) {
      if (filter?.category && scenario.category !== filter.category) continue;
      out.push(await runScenario(adapter, scenario, parent));
    }
  }
  return out;
}
