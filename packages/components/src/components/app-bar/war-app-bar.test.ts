import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-app-bar.js';
import type { WarAppBar } from './war-app-bar.js';

afterEach(() => document.body.replaceChildren());

const tick = () => new Promise((done) => setTimeout(done, 20));

async function make(props: Partial<WarAppBar> = {}) {
  const bar = document.createElement('war-app-bar') as WarAppBar;
  Object.assign(bar, props);
  document.body.append(bar);
  await bar.updateComplete;
  await tick();
  const $ = (selector: string) =>
    bar.shadowRoot!.querySelector<HTMLElement>(selector);
  return { bar, $ };
}

describe('war-app-bar', () => {
  it('renders brand, titles, status and landmark', async () => {
    const { $ } = await make({
      brandTitle: 'Acme',
      pageTitle: 'Report',
      headingLevel: 2,
      saveStatus: 'unsaved',
    });
    expect($('[part="brand"]')!.textContent).toContain('Acme');
    expect($('[role="heading"]')!.getAttribute('aria-level')).toBe('2');
    expect($('[part="status"]')!.textContent).toContain('Unsaved');
    expect($('[part="base"]')!.getAttribute('role')).toBe('banner');
  });

  it('formats badges and reports actions', async () => {
    const spy = vi.fn();
    const { bar, $ } = await make({
      actions: [{ id: 'inbox', label: 'Inbox', badge: 120 }],
      primaryAction: 'New',
    });
    bar.addEventListener('war-action-click', spy);
    bar.addEventListener('war-primary-action', spy);
    expect($('[part~="badge"]')!.textContent!.trim()).toBe('99+');
    $('[data-id="inbox"]')!.click();
    $('[part="primary-action"]')!.click();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('searches with the keyboard', async () => {
    const seen: string[] = [];
    const { bar, $ } = await make({
      showSearch: true,
      searchResults: [{ id: '1', label: 'Éclair' }],
    });
    bar.addEventListener('war-search-submit', (e) =>
      seen.push((e as CustomEvent<{ value: string }>).detail.value),
    );
    const input = $('input') as HTMLInputElement;
    input.dispatchEvent(new Event('focus'));
    input.value = 'ecl';
    input.dispatchEvent(new Event('input'));
    await bar.updateComplete;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await bar.updateComplete;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(seen).toEqual(['Éclair']);
  });

  it('switches to selection mode with plural text', async () => {
    const { bar, $ } = await make({ selectionMode: true, selectedCount: 1 });
    expect($('strong')!.textContent).toBe('1 item selected');
    bar.selectedCount = 3;
    await bar.updateComplete;
    expect($('strong')!.textContent).toBe('3 items selected');
  });

  it('dismisses the banner, toggles the theme and validates', async () => {
    const { bar, $ } = await make({
      announcement: 'Maintenance tonight',
      dismissibleAnnouncement: true,
      showThemeToggle: true,
      actions: [{ id: 'x', label: '' }],
    });
    $('[part="announcement"] button')!.click();
    await bar.updateComplete;
    expect($('[part="announcement"]')).toBeNull();
    $('[part="theme-toggle"]')!.click();
    expect(bar.theme).toBe('dark');
    expect(bar.validate()[0]).toContain('no accessible label');
  });

  it('restores the scroll padding it changed and ignores bad data', async () => {
    const { bar } = await make({
      syncScrollPadding: true,
      items: [null, { id: 'a', label: 'A' }] as unknown as WarAppBar['items'],
    });
    expect(document.documentElement.style.scrollPaddingTop).not.toBe('');
    bar.destroy();
    expect(document.documentElement.style.scrollPaddingTop).toBe('');
  });
});
