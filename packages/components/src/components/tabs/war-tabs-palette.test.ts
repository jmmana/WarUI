import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-tabs.js';
import type { WarTabs } from './war-tabs.js';

const items = () => [
  { value: 'a', label: 'Alpha', group: 'g', content: 'A' },
  { value: 'b', label: 'Beta', group: 'g', content: 'B' },
];

function mount(): WarTabs {
  const tabs = document.createElement('war-tabs');
  tabs.items = items();
  document.body.append(tabs);
  return tabs;
}

const getColor = (tabs: WarTabs) =>
  tabs.shadowRoot
    ?.querySelector<HTMLElement>('[data-color]')
    ?.style.getPropertyValue('--war-tabs-group-color');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('WarTabs group palette', () => {
  it('paints groups set after the first render once the palette arrives', async () => {
    const tabs = mount();
    await tabs.updateComplete;
    tabs.groups = [{ id: 'g', label: 'Group' }];
    await vi.waitFor(() => expect(getColor(tabs)).toMatch(/^#/));
  });

  it('accepts removal before the palette arrives', async () => {
    const tabs = mount();
    tabs.groups = [{ id: 'g', label: 'Group' }];
    await tabs.updateComplete;
    tabs.remove();
    await new Promise((resolve) => setTimeout(resolve, 50));
    document.body.append(tabs);
    await vi.waitFor(() => expect(getColor(tabs)).toMatch(/^#/));
  });
});
