import type { WarTabs } from './war-tabs.js';
import type { WarTabsItem, WarTabsState } from './types.js';

const settle = async (tabs: WarTabs): Promise<WarTabsState> => {
  await tabs.updateComplete;
  return tabs.getState();
};

const tabNode = (tabs: WarTabs, value: string): HTMLElement => {
  const node = Array.from(
    tabs.shadowRoot?.querySelectorAll<HTMLElement>('.tab') ?? [],
  ).find((tab) => tab.dataset.value === value);
  if (!node) throw new Error(`No tab ${value}`);
  return node;
};

/** Framework independent helpers, so tests never read internal markup. */
export const warTabsTestUtils = {
  async setData(tabs: WarTabs, items: WarTabsItem[]): Promise<WarTabsState> {
    tabs.items = items;
    return settle(tabs);
  },
  async click(tabs: WarTabs, value: string): Promise<WarTabsState> {
    await tabs.updateComplete;
    tabNode(tabs, value).click();
    return settle(tabs);
  },
  async press(tabs: WarTabs, key: string): Promise<WarTabsState> {
    await tabs.updateComplete;
    tabNode(tabs, tabs.getState().value).dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    return settle(tabs);
  },
  state: settle,
};

const three: WarTabsItem[] = [
  { value: 'one', label: 'One', content: 'First' },
  { value: 'two', label: 'Two', content: 'Second' },
  { value: 'three', label: 'Three', content: 'Third' },
];

/** Named states for screenshot and accessibility checks. */
export const warTabsReferenceStates: Record<
  string,
  Partial<WarTabs> & { items: WarTabsItem[] }
> = {
  default: { items: three },
  disabled: { items: [three[0]!, { ...three[1]!, disabled: true }] },
  loading: { items: [{ ...three[0]!, loading: true }] },
  error: { items: [{ ...three[0]!, error: 'Failed' }] },
  empty: { items: [{ value: 'one', label: 'One' }] },
};
