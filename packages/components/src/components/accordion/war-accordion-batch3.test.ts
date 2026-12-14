import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarAccordion } from './war-accordion.js';
import './war-accordion.js';

async function settle(list: WarAccordion) {
  await list.updateComplete;
  for (const item of list.getItems()) await item.updateComplete;
  await list.updateComplete;
}
async function mount(attributes = '', count = 4) {
  document.body.innerHTML = `<war-accordion-list ${attributes}>${Array.from({ length: count }, (_, i) => `<war-accordion-item value="v${i}" header="Section ${i}"><a slot="panel" href="#target">Details</a></war-accordion-item>`).join('')}</war-accordion-list>`;
  const list = document.querySelector(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  await settle(list);
  return list;
}
const button = (list: WarAccordion, index: number) =>
  list.getItems()[index]!.shadowRoot!.querySelector('button')!;

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('accordion batch 3', () => {
  it('ACCO-A06-F08 remembers one roving stop and rejects disabled targets', async () => {
    const list = await mount('focus-mode="roving"');
    expect(list.getItems().map((_, i) => button(list, i).tabIndex)).toEqual([
      0, -1, -1, -1,
    ]);
    list.focusItem('v2');
    await settle(list);
    expect(list.activeItemId).toBe('v2');
    expect(button(list, 2).tabIndex).toBe(0);
    expect(button(list, 0).tabIndex).toBe(-1);
    list.getItems()[1]!.disabled = true;
    expect(list.focusItem('v1').status).toBe('blocked');
    list.focusMode = 'all';
    await settle(list);
    expect(button(list, 0).tabIndex).toBe(0);
  });

  it('ACCO-A06-F12 debounces localisable API announcements without initial or user speech', async () => {
    const list = await mount('announce="programmatic" expand-mode="multiple"');
    vi.useFakeTimers();
    const region = list.shadowRoot!.querySelector('[aria-live="polite"]')!;
    expect(region.textContent?.trim()).toBe('');
    button(list, 0).click();
    await vi.advanceTimersByTimeAsync(150);
    expect(region.textContent?.trim()).toBe('');
    list.open('v1');
    list.open('v2');
    await vi.advanceTimersByTimeAsync(150);
    await settle(list);
    expect(region.textContent?.trim()).toBe('2 sections expanded');
    list.announceMessages = {
      ...list.announceMessages,
      collapsed: '{label}: cerrado',
    };
    list.close('v1');
    await vi.advanceTimersByTimeAsync(150);
    await settle(list);
    expect(region.textContent?.trim()).toBe('Section 1: cerrado');
  });

  it('ACCO-A06-F13 exposes labelled bulk controls and skips disabled items', async () => {
    const list = await mount(
      'show-bulk-controls expand-mode="multiple" aria-label="Policies"',
    );
    list.getItems()[1]!.disabled = true;
    const controls = list.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '[part="bulk-controls"] button',
    );
    expect(controls[0]!.getAttribute('aria-label')).toContain('Policies');
    controls[0]!.focus();
    controls[0]!.click();
    await settle(list);
    expect(list.getExpanded()).toEqual(['v0', 'v2', 'v3']);
    expect(controls[0]!.getAttribute('aria-disabled')).toBe('true');
    expect(list.shadowRoot!.activeElement).toBe(controls[0]);
    await list.collapseAll();
    await settle(list);
    expect(controls[1]!.getAttribute('aria-disabled')).toBe('true');
    list.expandMode = 'single';
    await settle(list);
    expect(
      list.shadowRoot!.querySelectorAll('[part="bulk-controls"] button'),
    ).toHaveLength(1);
  });

  it('ACCO-A06-F17 keeps collapsed content inert and reveals a find match through the owner', async () => {
    const list = await mount('hidden-until-found');
    const events: unknown[] = [];
    list.addEventListener('war-expanded-change', (e) =>
      events.push((e as unknown as CustomEvent).detail),
    );
    list.open('v0');
    await settle(list);
    const item = list.getItems()[1]!;
    const panel =
      item.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(panel.hasAttribute('hidden')).toBe(true);
    panel.dispatchEvent(new Event('beforematch'));
    await settle(list);
    expect(list.getExpanded()).toEqual(['v1']);
    expect(panel.hasAttribute('hidden')).toBe(false);
    expect(events.at(-1)).toMatchObject({ reason: 'find' });
    item.disabled = true;
    list.close('v1');
    await settle(list);
    panel.dispatchEvent(new Event('beforematch'));
    expect(item.expanded).toBe(false);
  });
});
