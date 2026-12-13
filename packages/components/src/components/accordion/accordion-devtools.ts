import type { WarAccordion } from './war-accordion.js';
import type { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionSelectorFormat = 'testid' | 'role' | 'css';
export type WarAccordionInspectPart = 'root' | 'item' | 'trigger' | 'panel';

export interface WarAccordionInspectEntry {
  part: WarAccordionInspectPart;
  element: HTMLElement;
  testId: string | null;
  state: string;
  selector: string;
}
export interface WarAccordionSelectorCopy {
  part: WarAccordionInspectPart;
  selector: string;
}
export interface WarAccordionInspectorOptions {
  format?: WarAccordionSelectorFormat;
  onSelectorCopy?: (copy: WarAccordionSelectorCopy) => void;
}

const nameOf = (item: WarAccordionItem): string =>
  (item.header || item.getAttribute('value') || '').trim();

function selectorFor(
  part: WarAccordionInspectPart,
  element: HTMLElement,
  item: WarAccordionItem | undefined,
  format: WarAccordionSelectorFormat,
  scope: string,
): string {
  const testId = element.getAttribute('data-testid');
  if (format === 'testid')
    return testId ? `[data-testid="${testId}"]` : `${scope} ${part}`;
  if (format === 'role') {
    const name = item ? nameOf(item) : '';
    if (part === 'trigger')
      return `getByRole('button', { name: '${name}', expanded: ${item?.expanded ?? false} })`;
    if (part === 'panel') return `getByRole('region', { name: '${name}' })`;
    if (part === 'item') return `getByRole('heading', { name: '${name}' })`;
    return `getByRole('group')`;
  }
  const value = item?.getAttribute('value');
  if (part === 'root') return scope;
  const base = `${scope} war-accordion-item[value="${value}"]`;
  return part === 'item' ? base : `${base} ::part(${part})`;
}

/** Lists every inspectable part with its test ID, state and selector. */
export function inspectAccordion(
  accordion: WarAccordion,
  format: WarAccordionSelectorFormat = 'testid',
): WarAccordionInspectEntry[] {
  const scope = accordion.id
    ? `war-accordion-list#${accordion.id}`
    : 'war-accordion-list';
  const entries: WarAccordionInspectEntry[] = [
    {
      part: 'root',
      element: accordion,
      testId: accordion.getAttribute('data-testid'),
      state: 'root',
      selector: selectorFor('root', accordion, undefined, format, scope),
    },
  ];
  for (const item of accordion.getItems()) {
    const state = item.expanded ? 'open' : 'closed';
    const parts: [WarAccordionInspectPart, HTMLElement | null][] = [
      ['item', item],
      ['trigger', item.shadowRoot?.querySelector('[part=trigger]') ?? null],
      ['panel', item.shadowRoot?.querySelector('.panel') ?? null],
    ];
    for (const [part, element] of parts)
      if (element)
        entries.push({
          part,
          element,
          testId: element.getAttribute('data-testid'),
          state,
          selector: selectorFor(part, element, item, format, scope),
        });
  }
  return entries;
}

export interface WarTestInspector {
  readonly active: boolean;
  format: WarAccordionSelectorFormat;
  enable(): void;
  disable(): void;
  copy(part: WarAccordionInspectPart, element: HTMLElement): string | undefined;
}

/**
 * Opt-in overlay: outlines are aria-hidden and ignore pointer events, so layout,
 * focus order and the accessibility tree stay untouched. Import it explicitly.
 */
export function createWarTestInspector(
  accordion: WarAccordion,
  options: WarAccordionInspectorOptions = {},
): WarTestInspector {
  let overlay: HTMLElement | undefined;
  const inspector: WarTestInspector = {
    format: options.format ?? 'testid',
    get active() {
      return overlay !== undefined;
    },
    enable() {
      if (overlay) return;
      overlay = accordion.ownerDocument.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.setAttribute('data-war-inspector', '');
      overlay.setAttribute('inert', '');
      for (const entry of inspectAccordion(accordion, inspector.format)) {
        const mark = accordion.ownerDocument.createElement('span');
        mark.setAttribute('data-part', entry.part);
        mark.setAttribute('data-state', entry.state);
        mark.textContent = entry.selector;
        overlay.append(mark);
      }
      accordion.after(overlay);
    },
    disable() {
      overlay?.remove();
      overlay = undefined;
    },
    copy(part, element) {
      const entry = inspectAccordion(accordion, inspector.format).find(
        (candidate) => candidate.part === part && candidate.element === element,
      );
      if (!entry) return undefined;
      options.onSelectorCopy?.({ part, selector: entry.selector });
      return entry.selector;
    },
  };
  return inspector;
}

/** One primitive per framework: run a DOM function in the page and return its result. */
export type WarAccordionEvaluate = <A, R>(
  fn: (arg: A) => R | Promise<R>,
  arg: A,
) => Promise<R>;
export interface WarAccordionPageDriver {
  evaluate: WarAccordionEvaluate;
}
export type WarAccordionPageLocate = 'prefix' | 'role';

/** Adapter for Playwright pages (anything with `evaluate`). */
export const playwrightAccordionDriver = (page: {
  evaluate: WarAccordionEvaluate;
}): WarAccordionPageDriver => ({ evaluate: (fn, arg) => page.evaluate(fn, arg) });
/** Adapter for WebDriver sessions (anything with `executeScript`). */
export const webdriverAccordionDriver = (driver: {
  executeScript: (script: string, ...args: unknown[]) => Promise<unknown>;
}): WarAccordionPageDriver => ({
  evaluate: async (fn, arg) =>
    (await driver.executeScript(
      `return (${fn.toString()})(arguments[0]);`,
      arg,
    )) as never,
});
/** Adapter for Cypress (`cy.window()`); resolves through a promise. */
export const cypressAccordionDriver = (cy: {
  window: () => { then: (callback: (win: Window) => void) => unknown };
}): WarAccordionPageDriver => ({
  evaluate: (fn, arg) =>
    new Promise((resolve, reject) => {
      cy.window().then((win) => {
        void Promise.resolve(fn.call(win, arg)).then(resolve, reject);
      });
    }),
});

interface PageArg {
  scope: string;
  by: WarAccordionPageLocate;
  name?: string;
  action?: 'names' | 'expanded' | 'expand' | 'collapse' | 'idle';
}
function pageScript(arg: PageArg): unknown {
  const root =
    arg.by === 'role'
      ? document.querySelector(`war-accordion-list[aria-label="${arg.scope}"]`)
      : document.querySelector(
          `war-accordion-list[data-testid="${arg.scope}"], war-accordion-list#${arg.scope}`,
        );
  const list = root as unknown as {
    getItems(): (HTMLElement & {
      header: string;
      expanded: boolean;
      updateComplete: Promise<unknown>;
      transitionEnd(): Promise<unknown>;
      shadowRoot: ShadowRoot;
    })[];
  } | null;
  if (!list) throw new Error(`Accordion "${arg.scope}" not found`);
  const all = list.getItems();
  const find = () => {
    const hit = all.find((item) => item.header.trim() === arg.name);
    if (!hit) throw new Error(`Item "${arg.name}" not found`);
    return hit;
  };
  const idle = () =>
    Promise.all(all.map((i) => i.updateComplete.then(() => i.transitionEnd())));
  switch (arg.action) {
    case 'names':
      return all.map((item) => item.header.trim());
    case 'expanded':
      return all.filter((item) => item.expanded).map((i) => i.header.trim());
    case 'idle':
      return idle().then(() => true);
    default: {
      const item = find();
      if (item.expanded !== (arg.action === 'expand'))
        item.shadowRoot.querySelector<HTMLElement>('[part=trigger]')!.click();
      return idle().then(() => true);
    }
  }
}

export class WarAccordionItemPage {
  constructor(
    private readonly page: AccordionPage,
    readonly name: string,
  ) {}
  async expand(): Promise<void> {
    await this.page.run('expand', this.name);
  }
  async collapse(): Promise<void> {
    await this.page.run('collapse', this.name);
  }
  async isExpanded(): Promise<boolean> {
    return (await this.page.expandedItems()).includes(this.name);
  }
}

/** Page object: same methods for every framework adapter; actions wait for idle. */
export class AccordionPage {
  constructor(
    private readonly driver: WarAccordionPageDriver,
    readonly scope: string,
    readonly by: WarAccordionPageLocate = 'prefix',
  ) {}
  /** @internal */
  run<R>(action: NonNullable<PageArg['action']>, name?: string): Promise<R> {
    return this.driver.evaluate(pageScript, {
      scope: this.scope,
      by: this.by,
      name,
      action,
    } as PageArg) as Promise<R>;
  }
  item(name: string): WarAccordionItemPage {
    return new WarAccordionItemPage(this, name);
  }
  itemNames(): Promise<string[]> {
    return this.run('names');
  }
  expandedItems(): Promise<string[]> {
    return this.run('expanded');
  }
  async waitIdle(): Promise<void> {
    await this.run('idle');
  }
}
