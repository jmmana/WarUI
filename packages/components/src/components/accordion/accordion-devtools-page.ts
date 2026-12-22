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
export const getPlaywrightAccordionDriver = (page: {
  evaluate: WarAccordionEvaluate;
}): WarAccordionPageDriver => ({ evaluate: (fn, arg) => page.evaluate(fn, arg) });

/** Adapter for WebDriver sessions (anything with `executeScript`). */
export const getWebdriverAccordionDriver = (driver: {
  executeScript: (script: string, ...args: unknown[]) => Promise<unknown>;
}): WarAccordionPageDriver => ({
  evaluate: async (fn, arg) =>
    (await driver.executeScript(
      `return (${fn.toString()})(arguments[0]);`,
      arg,
    )) as never,
});

/** Adapter for Cypress (`cy.window()`); resolves through a promise. */
export const getCypressAccordionDriver = (cy: {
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

/** Runs get page script. */
function getPageScript(arg: PageArg): unknown {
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
    return this.driver.evaluate(getPageScript, {
      scope: this.scope,
      by: this.by,
      name,
      action,
    }) as Promise<R>;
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
export { getPlaywrightAccordionDriver as playwrightAccordionDriver };
export { getWebdriverAccordionDriver as webdriverAccordionDriver };
export { getCypressAccordionDriver as cypressAccordionDriver };
