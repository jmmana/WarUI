import type { WarAccordion } from './war-accordion.js';
import type { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionVia = 'pointer' | 'keyboard' | 'touch';

const nameOf = (item: WarAccordionItem): string =>
  (
    item.shadowRoot
      ?.querySelector('[part=trigger]')
      ?.getAttribute('aria-label') ||
    item.header ||
    item.querySelector('[slot=header],[slot=title]')?.textContent ||
    item.shadowRoot?.querySelector('.text')?.textContent ||
    ''
  ).trim();

const items = (root: ParentNode): WarAccordionItem[] => {
  const lists = [
    ...(root instanceof Element && root.localName === 'war-accordion-list'
      ? [root]
      : []),
    ...root.querySelectorAll('war-accordion-list'),
  ] as WarAccordion[];
  return lists.flatMap((list) => list.getItems());
};

/** Resolves by accessible name first, then by test ID or value. */
export function queryAccordionItem(
  root: ParentNode,
  name: string,
): WarAccordionItem | null {
  const all = items(root);
  return (
    all.find((item) => nameOf(item) === name) ??
    all.find(
      (item) =>
        item.getAttribute('data-testid') === name || item.value === name,
    ) ??
    null
  );
}
export function getAccordionItem(
  root: ParentNode,
  name: string,
): WarAccordionItem {
  const found = queryAccordionItem(root, name);
  if (found) return found;
  throw new Error(
    `No accordion item named "${name}". Available items: ${
      items(root)
        .map((item) => `"${nameOf(item)}"`)
        .join(', ') || '(none)'
    }`,
  );
}
export async function findAccordionItem(
  root: ParentNode,
  name: string,
  {
    timeout = 1000,
    interval = 20,
  }: { timeout?: number; interval?: number } = {},
): Promise<WarAccordionItem> {
  const end = Date.now() + timeout;
  for (;;) {
    const found = queryAccordionItem(root, name);
    if (found) return found;
    if (Date.now() >= end) return getAccordionItem(root, name);
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
}
export const getAccordionTrigger = (
  root: ParentNode,
  name: string,
): HTMLElement =>
  getAccordionItem(root, name).shadowRoot!.querySelector<HTMLElement>(
    '[part=trigger]',
  )!;
export const getAccordionPanel = (
  root: ParentNode,
  name: string,
): HTMLElement =>
  getAccordionItem(root, name).shadowRoot!.querySelector<HTMLElement>(
    '.panel',
  )!;

/** Scopes every helper to one accordion. */
export const within = (root: ParentNode) => ({
  getItem: (name: string) => getAccordionItem(root, name),
  queryItem: (name: string) => queryAccordionItem(root, name),
  findItem: (name: string, options?: { timeout?: number }) =>
    findAccordionItem(root, name, options),
  getTrigger: (name: string) => getAccordionTrigger(root, name),
  getPanel: (name: string) => getAccordionPanel(root, name),
});

function activate(trigger: HTMLElement, via: WarAccordionVia): void {
  if (via === 'keyboard') {
    trigger.focus();
    const down = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });
    trigger.dispatchEvent(down);
    trigger.dispatchEvent(
      new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }),
    );
    if (!down.defaultPrevented) trigger.click();
  } else if (via === 'touch') {
    trigger.dispatchEvent(new Event('touchstart', { bubbles: true }));
    trigger.dispatchEvent(new Event('touchend', { bubbles: true }));
    trigger.click();
  } else trigger.click();
}
async function drive(
  root: ParentNode,
  name: string,
  wanted: boolean | 'toggle',
  via: WarAccordionVia,
): Promise<void> {
  const item = getAccordionItem(root, name);
  if (item.disabled)
    throw new Error(`Cannot change "${name}": the item is disabled.`);
  if (wanted !== 'toggle' && item.expanded === wanted) return;
  await activate(
    item.shadowRoot!.querySelector<HTMLElement>('[part=trigger]')!,
    via,
  );
  await item.updateComplete;
}
export const expandItem = (
  root: ParentNode,
  name: string,
  { via = 'pointer' }: { via?: WarAccordionVia } = {},
) => drive(root, name, true, via);
export const collapseItem = (
  root: ParentNode,
  name: string,
  { via = 'pointer' }: { via?: WarAccordionVia } = {},
) => drive(root, name, false, via);
export const toggleItem = (
  root: ParentNode,
  name: string,
  { via = 'pointer' }: { via?: WarAccordionVia } = {},
) => drive(root, name, 'toggle', via);
export function focusTrigger(root: ParentNode, name: string): void {
  getAccordionTrigger(root, name).focus();
}

export interface WarAccordionMatchResult {
  pass: boolean;
  message: () => string;
}
export function toBeExpanded(item: WarAccordionItem): WarAccordionMatchResult {
  return {
    pass: item.expanded,
    message: () =>
      `expected "${nameOf(item)}" to be ${item.expanded ? 'collapsed' : 'expanded'}`,
  };
}
export function toBeCollapsed(item: WarAccordionItem): WarAccordionMatchResult {
  return {
    pass: !item.expanded,
    message: () =>
      `expected "${nameOf(item)}" to be ${item.expanded ? 'collapsed' : 'expanded'}`,
  };
}
export function toHaveExpandedItems(
  accordion: WarAccordion,
  expected: readonly string[],
): WarAccordionMatchResult {
  const actual = accordion
    .getItems()
    .filter((item) => item.expanded)
    .map(nameOf);
  const pass =
    actual.length === expected.length &&
    expected.every((name) => actual.includes(name));
  return {
    pass,
    message: () =>
      `expected [${expected.join(', ')}] but got [${actual.join(', ')}]`,
  };
}

/** Resolves once every item finished its transition; rejects on timeout. */
export async function waitForAccordionIdle(
  accordion: WarAccordion,
  { timeout = 2000 }: { timeout?: number } = {},
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () =>
        reject(new Error(`Accordion did not become idle within ${timeout}ms.`)),
      timeout,
    );
  });
  try {
    await Promise.race([
      Promise.all(
        accordion
          .getItems()
          .map((item) => item.updateComplete.then(() => item.transitionEnd())),
      ),
      limit,
    ]);
  } finally {
    clearTimeout(timer);
  }
}
