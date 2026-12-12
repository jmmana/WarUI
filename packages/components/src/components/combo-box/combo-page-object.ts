/** Selector strategies of the page object. */
export type SelectorStrategy = 'test-id' | 'role';

/** What a browser-automation runner must offer. */
export interface PageDriver {
  click(selector: string): Promise<void>;
  fill(selector: string, text: string): Promise<void>;
  text(selector: string): Promise<string>;
  texts(selector: string): Promise<string[]>;
  waitFor(selector: string, timeoutMs?: number): Promise<void>;
}

/** Selectors for every part, for one root id and strategy. */
export function selectorsManifest(
  rootId: string,
  strategy: SelectorStrategy,
): Record<string, string> {
  if (strategy === 'role')
    return {
      root: `war-combo-box`,
      input: '[role=combobox]',
      toggle: '[part=toggle]',
      listbox: '[role=listbox]',
      option: '[role=option]',
      chip: '[part~=chip]',
      chipRemove: '[part=chip-remove]',
      error: '[role=alert]',
    };
  const id = (part: string) => `[data-testid="${rootId}-${part}"]`;
  return {
    root: `[test-id="${rootId}"]`,
    input: id('input'),
    toggle: id('toggle'),
    listbox: id('listbox'),
    option: id('option'),
    chip: id('chip'),
    chipRemove: id('chip-remove'),
    error: id('error'),
  };
}

/** Framework-neutral page object: the same vocabulary as the unit-test harness. */
export class WarComboBoxPage {
  readonly selectors: Record<string, string>;

  constructor(
    private readonly driver: PageDriver,
    rootId: string,
    strategy: SelectorStrategy = 'test-id',
  ) {
    this.selectors = selectorsManifest(rootId, strategy);
  }

  async open(): Promise<void> {
    await this.driver.click(this.selectors.toggle!);
    await this.driver.waitFor(this.selectors.listbox!);
  }

  async type(text: string): Promise<void> {
    await this.driver.fill(this.selectors.input!, text);
  }

  async waitForOptions(): Promise<void> {
    await this.driver.waitFor(this.selectors.option!);
  }

  async options(): Promise<string[]> {
    return this.driver.texts(this.selectors.option!);
  }

  async selectByLabel(label: string): Promise<void> {
    await this.open();
    await this.waitForOptions();
    const labels = await this.options();
    const at = labels.findIndex((l) => l.trim() === label);
    if (at < 0) throw new Error(`No option labelled "${label}"`);
    await this.driver.click(`${this.selectors.option!}:nth-of-type(${at + 1})`);
  }

  async getSelectedLabels(): Promise<string[]> {
    return (await this.driver.texts(this.selectors.chip!)).map((t) =>
      t.replace(/\s*[×✕x]$/, '').trim(),
    );
  }
}

export type RunnerAdapter = 'playwright' | 'cypress' | 'webdriverio';

/** Source of the page object for one runner, so E2E code reads like the unit tests. */
export function pageObjectCode(
  runner: RunnerAdapter,
  rootId: string,
  strategy: SelectorStrategy,
): string {
  const s = selectorsManifest(rootId, strategy);
  const q = JSON.stringify;
  if (runner === 'playwright')
    return `import type { Page } from '@playwright/test';

export class ComboPage {
  constructor(private page: Page) {}
  input = () => this.page.locator(${q(s.input)});
  async selectByLabel(label: string) {
    await this.page.locator(${q(s.toggle)}).click();
    await this.page.locator(${q(s.option)}, { hasText: label }).click();
  }
  async waitForOptions() {
    await this.page.locator(${q(s.option)}).first().waitFor();
  }
}`;
  if (runner === 'cypress')
    return `export const comboPage = {
  input: () => cy.get(${q(s.input)}),
  selectByLabel(label: string) {
    cy.get(${q(s.toggle)}).click();
    cy.contains(${q(s.option)}, label).click();
  },
  waitForOptions() {
    cy.get(${q(s.option)}).should('exist');
  },
};`;
  return `export class ComboPage {
  get input() { return $(${q(s.input)}); }
  async selectByLabel(label: string) {
    await $(${q(s.toggle)}).click();
    await $(\`${s.option}=\${label}\`).click();
  }
  async waitForOptions() {
    await $(${q(s.option)}).waitForExist();
  }
}`;
}

/** A driver over a real DOM, piercing the combo box's shadow root. For tests and docs. */
export function domDriver(host: HTMLElement): PageDriver {
  const all = (selector: string): HTMLElement[] => {
    const root = host.shadowRoot ?? host;
    const attr = /^\[test-id="(.+)"\]$/.exec(selector);
    if (attr) return host.getAttribute('test-id') === attr[1] ? [host] : [];
    return [...root.querySelectorAll<HTMLElement>(selector)];
  };
  return {
    click: (s) => {
      const nth = /^(.*):nth-of-type\((\d+)\)$/.exec(s);
      const list = all(nth ? nth[1]! : s);
      const el = nth ? list[Number(nth[2]) - 1] : list[0];
      if (!el) return Promise.reject(new Error(`Nothing matches ${s}`));
      el.click();
      return Promise.resolve();
    },
    fill: (s, text) => {
      const el = all(s)[0] as HTMLInputElement | undefined;
      if (!el) return Promise.reject(new Error(`Nothing matches ${s}`));
      el.value = text;
      el.dispatchEvent(
        new InputEvent('input', { bubbles: true, composed: true }),
      );
      return Promise.resolve();
    },
    text: (s) => Promise.resolve(all(s)[0]?.textContent?.trim() ?? ''),
    texts: (s) =>
      Promise.resolve(
        all(s).map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()),
      ),
    waitFor: async (s, timeout = 500) => {
      const end = Date.now() + timeout;
      while (!all(s).length) {
        if (Date.now() > end) throw new Error(`Timed out waiting for ${s}`);
        await new Promise((r) => setTimeout(r, 5));
      }
    },
  };
}
