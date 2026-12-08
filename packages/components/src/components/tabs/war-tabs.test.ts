import { afterEach, describe, expect, it } from 'vitest';
import './war-tabs.js';
import type { WarTabs, WarTabsChangeDetail } from './war-tabs.js';

const markup = `<div slot="a" data-label="Alpha">A</div><div slot="b" data-label="Beta" data-disabled>B</div><div slot="c" data-label="Gamma"><template><input /></template></div>`;

async function mount(
  setup: Partial<WarTabs> = {},
  content = markup,
): Promise<WarTabs> {
  document.body.innerHTML = `<war-tabs>${content}</war-tabs>`;
  const tabs = document.querySelector('war-tabs') as WarTabs;
  Object.assign(tabs, setup);
  await tabs.updateComplete;
  return tabs;
}
const buttons = (tabs: WarTabs) => [
  ...tabs.shadowRoot!.querySelectorAll('button'),
];
const panels = (tabs: WarTabs) => [
  ...tabs.shadowRoot!.querySelectorAll<HTMLElement>('[role=tabpanel]'),
];
const key = (node: Element, name: string) =>
  node.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    }),
  );
const css = () =>
  String(
    (customElements.get('war-tabs') as unknown as { styles: unknown[] }).styles,
  );

afterEach(() => {
  document.body.innerHTML = '';
});

describe('WarTabs', () => {
  it('TABS-A01-F01 builds tabs from markup or data', async () => {
    const tabs = await mount();
    expect(buttons(tabs).map((b) => b.textContent.trim())).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
    ]);
    tabs.items = [{ value: 'a', label: 'Only' }];
    await tabs.updateComplete;
    expect(buttons(tabs).map((b) => b.textContent.trim())).toEqual(['Only']);
  });
  it('TABS-A01-F02 selects a tab and emits the change', async () => {
    const tabs = await mount();
    const seen: WarTabsChangeDetail[] = [];
    tabs.addEventListener('war-change', (event) =>
      seen.push((event as CustomEvent<WarTabsChangeDetail>).detail),
    );
    buttons(tabs)[2]!.click();
    expect(tabs.value).toBe('c');
    expect(seen).toMatchObject([{ value: 'c', previousValue: 'a' }]);
  });
  it('TABS-A01-F05 leaves the value to the host in controlled mode', async () => {
    const tabs = await mount({ controlled: true, value: 'a' });
    buttons(tabs)[2]!.click();
    expect(tabs.value).toBe('a');
  });
  it('TABS-A02-F01 selects by click and ignores disabled tabs', async () => {
    const tabs = await mount();
    buttons(tabs)[1]!.click();
    expect(tabs.value).toBe('');
    buttons(tabs)[2]!.click();
    await tabs.updateComplete;
    expect(panels(tabs).map((p) => p.hidden)).toEqual([true, true, false]);
  });
  it('TABS-A02-F02 moves with arrows, skipping disabled and wrapping', async () => {
    const tabs = await mount();
    key(buttons(tabs)[0]!, 'ArrowRight');
    expect(tabs.value).toBe('c');
    await tabs.updateComplete;
    key(buttons(tabs)[2]!, 'ArrowRight');
    expect(tabs.value).toBe('a');
  });
  it('TABS-A03-F02 scrolls an overflowing tab list', () => {
    expect(css()).toContain('overflow-x: auto');
  });
  it('TABS-A04-F01 renders lazy panels on first activation', async () => {
    const tabs = await mount({ lazy: true });
    expect(tabs.querySelector('input')).toBeNull();
    const rendered: string[] = [];
    tabs.addEventListener('war-panel-render', (event) =>
      rendered.push((event as CustomEvent<{ value: string }>).detail.value),
    );
    tabs.select('c');
    await tabs.updateComplete;
    expect(tabs.querySelector('input')).toBeTruthy();
    expect(rendered).toEqual(['c']);
  });
  it('TABS-A07-F01 sets roles, relations and the accessible name', async () => {
    const tabs = await mount({ label: 'Sections' });
    const list = tabs.shadowRoot!.querySelector('[role=tablist]')!;
    expect(list.getAttribute('aria-label')).toBe('Sections');
    expect(buttons(tabs)[0]!.getAttribute('aria-controls')).toBe(
      panels(tabs)[0]!.id,
    );
    expect(panels(tabs)[0]!.getAttribute('aria-labelledby')).toBe(
      buttons(tabs)[0]!.id,
    );
  });
  it('TABS-A07-F02 supports Home, End, vertical keys and manual activation', async () => {
    const tabs = await mount({
      orientation: 'vertical',
      activation: 'manual',
    });
    key(buttons(tabs)[0]!, 'ArrowDown');
    expect(tabs.value).toBe('');
    expect(tabs.shadowRoot!.activeElement).toBe(buttons(tabs)[2]);
    key(buttons(tabs)[2]!, 'Home');
    expect(tabs.shadowRoot!.activeElement).toBe(buttons(tabs)[0]);
    key(buttons(tabs)[0]!, 'End');
    expect(tabs.shadowRoot!.activeElement).toBe(buttons(tabs)[2]);
  });
  it('TABS-A07-F03 keeps one tab stop that follows the selection', async () => {
    const tabs = await mount();
    expect(buttons(tabs).map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    tabs.select('c');
    await tabs.updateComplete;
    expect(buttons(tabs).map((b) => b.tabIndex)).toEqual([-1, -1, 0]);
  });
  it('TABS-A08-F02 applies light, dark and auto themes', async () => {
    const tabs = await mount({ theme: 'dark' });
    expect(tabs.getAttribute('data-war-theme')).toBe('dark');
    tabs.theme = 'auto';
    await tabs.updateComplete;
    expect(tabs.hasAttribute('data-war-theme')).toBe(false);
  });
  it('TABS-A08-F05 exposes its parts', async () => {
    const tabs = await mount();
    expect(buttons(tabs)[0]!.getAttribute('part')).toBe('tab selected');
    expect(tabs.shadowRoot!.querySelector('[part=tablist]')).toBeTruthy();
    expect(panels(tabs)[0]!.getAttribute('part')).toBe('panel');
  });
});
