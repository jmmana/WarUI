import type { SelectScheduler } from './select-harness-fixtures.js';

export interface SelectDriver {
  trigger: () => HTMLElement | null;
  listbox: () => HTMLElement | null;
  options: () => HTMLElement[];
  chips: () => HTMLElement[];
}


/** DOM-only driver; the listbox is found through aria-controls, inline or portaled. */
export function selectDomDriver(
  root: ParentNode,
  doc: Document = document,
): SelectDriver {
  const trigger = () => root.querySelector<HTMLElement>('[role="combobox"]');
  const listbox = () => {
    const id = trigger()?.getAttribute('aria-controls');
    return id ? doc.getElementById(id) : null;
  };
  return {
    trigger,
    listbox,
    options: () => [
      ...(listbox()?.querySelectorAll<HTMLElement>('[role="option"]') ?? []),
    ],
    chips: () => [
      ...root.querySelectorAll<HTMLElement>('[data-testid$="chip"]'),
    ],
  };
}


export class SelectPageObject {
  constructor(readonly driver: SelectDriver) {}
  get isOpen() {
    return this.driver.trigger()?.getAttribute('aria-expanded') === 'true';
  }
  open() {
    if (!this.isOpen) this.driver.trigger()?.click();
    return this;
  }
  close() {
    if (this.isOpen) this.driver.trigger()?.click();
    return this;
  }
  labels() {
    return this.driver.options().map((o) => o.textContent.trim());
  }
  selectByLabel(label: string) {
    this.open();
    this.driver
      .options()
      .find((o) => o.textContent.trim() === label)
      ?.click();
    return this;
  }
  selectByValue(value: string) {
    this.open();
    this.driver
      .options()
      .find((o) => o.dataset.value === value)
      ?.click();
    return this;
  }
  selected() {
    return this.driver
      .options()
      .filter((o) => o.getAttribute('aria-selected') === 'true')
      .map((o) => o.dataset.value ?? '');
  }
  toggle(label: string) {
    return this.selectByLabel(label);
  }
  chipLabels() {
    return this.driver.chips().map((c) => c.textContent.trim());
  }
  removeChip(label: string) {
    this.driver
      .chips()
      .find((c) => c.textContent.trim() === label)
      ?.querySelector<HTMLElement>('[data-testid$="chip-remove"]')
      ?.click();
    return this;
  }
}


/** Waits on observable state through an injected scheduler, never a fixed sleep. */
export async function selectWaitFor(
  condition: () => boolean,
  scheduler: Pick<SelectScheduler, 'setTimeout'>,
  { interval = 10, attempts = 100 } = {},
): Promise<boolean> {
  for (let i = 0; i < attempts; i += 1) {
    if (condition()) return true;
    await new Promise<void>((resolve) =>
      scheduler.setTimeout(resolve, interval),
    );
  }
  return condition();
}


/** Scrolls a virtual list until the option renders, through the public scroll API. */
export function selectScrollToOption(
  list: { rendered: () => string[]; scrollToOption: (value: string) => void },
  value: string,
): boolean {
  if (list.rendered().includes(value)) return true;
  list.scrollToOption(value);
  return list.rendered().includes(value);
}


export interface SelectAriaState {
  role?: string | null;
  expanded?: string | null;
  controls?: string | null;
  activedescendant?: string | null;
  multiselectable?: string | null;
  options?: { selected: string | null; disabled: string | null }[];
}


/** Returns contract violations; empty means the ARIA contract holds. */
export function selectAssertAria(
  state: SelectAriaState,
  open: boolean,
  multiple = false,
): string[] {
  const issues: string[] = [];
  if (state.role !== 'combobox') issues.push('trigger role must be combobox');
  if (state.expanded !== String(open))
    issues.push('aria-expanded must match open state');
  if (!state.controls) issues.push('aria-controls missing');
  if (open && !state.activedescendant && (state.options?.length ?? 0) > 0)
    issues.push('aria-activedescendant missing');
  if (multiple && state.multiselectable !== 'true')
    issues.push('aria-multiselectable missing');
  state.options?.forEach((o, i) => {
    if (o.selected === null) issues.push(`option ${i} lacks aria-selected`);
  });
  return issues;
}
