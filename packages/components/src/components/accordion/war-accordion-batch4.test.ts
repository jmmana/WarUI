import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { html } from 'lit';
import { render } from '@lit-labs/ssr';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';
import {
  registerLocale,
  accordionEnglish,
  accordionTemplate,
} from './accordion-messages.js';
import {
  withAsyncContent,
  withDeferredMount,
  withKeepAlive,
  withVirtualization,
} from './accordion-features.js';

async function settle(element: WarAccordion): Promise<void> {
  await element.updateComplete;
  for (const item of element.getItems()) await item.updateComplete;
  await element.updateComplete;
}
async function mount(count = 5, virtualize = false): Promise<WarAccordion> {
  const element = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  element.items = Array.from({ length: count }, (_, index) => ({
    value: `v${index}`,
    header: `Header ${index}`,
    content: `Content ${index}`,
  }));
  element.virtualize = virtualize;
  document.body.append(element);
  await settle(element);
  return element;
}
function key(element: WarAccordion, value: string): void {
  const item =
    element.getItems().find((entry) => entry.value === element.activeItemId) ??
    element.getItems()[0]!;
  item.shadowRoot!.querySelector('button')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: value,
      bubbles: true,
      composed: true,
    }),
  );
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('accordion batch 4', () => {
  it('ACCO-A05-F16 bounds rendering and preserves expansion across ranges', async () => {
    const element = await mount(50_000, true);
    expect(element.getItems().length).toBeLessThanOrEqual(24);
    expect(element.shadowRoot!.querySelector('style')!.textContent).toContain(
      'height:2000000px',
    );
    element.open('v0');
    const viewport =
      element.shadowRoot!.querySelector<HTMLElement>('.virtual-viewport')!;
    const ranges = vi.fn();
    element.addEventListener('war-range-change', ranges);
    viewport.scrollTop = 20_000;
    viewport.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    await settle(element);
    expect(element.getItems().length).toBeGreaterThanOrEqual(22);
    expect(element.getItems().length).toBeLessThanOrEqual(24);
    expect(ranges).toHaveBeenCalledOnce();
    viewport.scrollTop = 0;
    viewport.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    await settle(element);
    expect(element.getItems()[0]!.expanded).toBe(true);
  });
  it('ACCO-A05-F17 measures keyed heights and anchors the viewport', async () => {
    const callbacks: ResizeObserverCallback[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          callbacks.push(callback);
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const element = await mount(100, true);
    element.estimatedItemHeight = 40;
    element.scrollAnchoring = true;
    await settle(element);
    const first = element.getItems()[0]!;
    const viewport =
      element.shadowRoot!.querySelector<HTMLElement>('.virtual-viewport')!;
    viewport.scrollTop = 400;
    viewport.dispatchEvent(new Event('scroll'));
    callbacks.at(-1)!(
      [
        {
          target: first,
          borderBoxSize: [{ blockSize: 80 }],
        } as unknown as ResizeObserverEntry,
      ],
      {} as unknown as ResizeObserver,
    );
    expect(element.measuredHeights.get('v0')).toBe(80);
    expect(viewport.scrollTop).toBe(440);
    element.scrollToItem(20, 'center');
    await settle(element);
    expect(viewport.scrollTop).toBe(610);
  });
  it('ACCO-A05-F18 navigates the entire virtual list and pins focus', async () => {
    const element = await mount(20_000, true);
    element.focusItem(0);
    await settle(element);
    key(element, 'End');
    await settle(element);
    expect(element.focusedIndex).toBe(19_999);
    const last = element.getItems().find((item) => item.value === 'v19999')!;
    expect(last.shadowRoot!.activeElement?.getAttribute('aria-posinset')).toBe(
      '20000',
    );
    expect(last.shadowRoot!.activeElement?.getAttribute('aria-setsize')).toBe(
      '20000',
    );
    const viewport =
      element.shadowRoot!.querySelector<HTMLElement>('.virtual-viewport')!;
    viewport.scrollTop = 0;
    viewport.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    await settle(element);
    expect(last.isConnected).toBe(true);
    expect(last.shadowRoot!.activeElement).not.toBeNull();
    key(element, 'Home');
    await settle(element);
    expect(element.focusedIndex).toBe(0);
  });
  it('ACCO-A05-F19 emits stable server ids and expanded lazy content', () => {
    const template = () =>
      html`<war-accordion-list
        id-prefix="faq"
        .mountStrategy=${'lazy'}
        .expandedIds=${['a']}
        .items=${[
          { value: 'a', header: 'A', content: 'Answer' },
          { value: 'b', header: 'B', content: 'Hidden answer' },
        ]}
      ></war-accordion-list>`;
    const first = [...render(template())]
      .map((part) => (typeof part === 'string' ? part : ''))
      .join('');
    const second = [...render(template())]
      .map((part) => (typeof part === 'string' ? part : ''))
      .join('');
    expect(first).toBe(second);
    expect(first).toContain('faq-a-panel');
    expect(first).toContain('aria-expanded="true"');
    expect(first).toContain('Answer');
    expect(first).not.toContain('Hidden answer');
  });
  it('ACCO-A05-F20 exposes independent feature configuration entry points', async () => {
    const element = await mount();
    expect(element.virtualize).toBe(false);
    expect(withVirtualization(element, { overscan: 2 })).toBe(element);
    expect(element.overscan).toBe(2);
    withKeepAlive(element);
    expect(element.keepAlive).toBe(true);
    withDeferredMount(element);
    expect(element.deferMount).toBe('idle');
    const loader = vi.fn(() => Promise.resolve('ready'));
    withAsyncContent(element, loader);
    expect(element.getItems()[0]!.loader).toBe(loader);
  });
  it('ACCO-A06-F18 restores logical focus on reorder, removal and empty arrays', async () => {
    const element = await mount();
    element.focusItem('v2');
    element.items = [...element.items!].reverse();
    await settle(element);
    expect(
      element.getItems().find((item) => item.value === 'v2')!.shadowRoot!
        .activeElement,
    ).not.toBeNull();
    element.items = element.items.filter((item) => item?.value !== 'v2');
    await settle(element);
    await settle(element);
    const active = element
      .getItems()
      .find((item) => item.value === element.activeItemId);
    expect(active).toBeDefined();
    expect(
      active!.shadowRoot!.querySelector('button')!.getAttribute('tabindex'),
    ).toBe('0');
    element.items = [];
    await settle(element);
    expect(document.activeElement).toBe(element);
  });
  it('ACCO-A06-F19 scopes nested keyboard handling and increments headings', async () => {
    const parent = await mount(2);
    const child = document.createElement(
      'war-accordion-list',
    ) as unknown as WarAccordion;
    child.slot = 'panel';
    child.items = [
      { value: 'a', header: 'A' },
      { value: 'b', header: 'B' },
    ];
    parent.getItems()[0]!.append(child);
    parent.open('v0');
    await settle(child);
    child.focusItem('a');
    key(child, 'End');
    await settle(child);
    expect(child.activeItemId).toBe('b');
    expect(parent.activeItemId).not.toBe('b');
    expect(child.getItems()[0]!.headingLevel).toBe(4);
  });
  it('ACCO-A06-F20 wraps by default and preserves full truncated names', async () => {
    const element = await mount(1);
    expect(element.headerWrap).toBe('wrap');
    const title = 'Long unbroken multilingual title 日本語'.repeat(10);
    element.items = [{ value: 'v0', header: title }];
    element.headerWrap = 'truncate';
    await settle(element);
    const button = element.getItems()[0]!.shadowRoot!.querySelector('button')!;
    expect(button.title).toBe(title);
    expect(button.textContent).toContain(title);
    expect(element.getItems()[0]!.getAttribute('header-wrap')).toBe('truncate');
  });
  it('ACCO-A06-F21 keeps vertical RTL navigation and localizes announcements', async () => {
    const element = await mount();
    element.dir = 'rtl';
    element.locale = 'ar';
    element.messages = { expanded: 'فتح {label}' };
    element.announce = 'all';
    element.announceDebounce = 0;
    element.focusItem('v0');
    key(element, 'ArrowDown');
    expect(element.activeItemId).toBe('v1');
    element.open('v1');
    await new Promise((resolve) => setTimeout(resolve, 5));
    await settle(element);
    const live = element.shadowRoot!.querySelector('[aria-live="polite"]')!;
    expect(live.getAttribute('lang')).toBe('ar');
    expect(live.textContent).toContain('فتح Header 1');
  });
  it('ACCO-A07-F05 reverses horizontal arrows in RTL and skips disabled headers', async () => {
    const element = await mount(4);
    element.orientation = 'horizontal';
    element.dir = 'rtl';
    element.items = element.items!.map((item, index) => ({
      ...item,
      disabled: index === 1,
    }));
    await settle(element);
    const report = vi.fn();
    element.addEventListener('war-focusheader', report);
    element.focusItem('v0');
    key(element, 'ArrowLeft');
    expect(element.activeItemId).toBe('v2');
    expect(
      (report.mock.calls.at(-1)![0] as CustomEvent<{ index: number }>).detail
        .index,
    ).toBe(2);
    key(element, 'End');
    expect(element.activeItemId).toBe('v3');
    key(element, 'Home');
    expect(element.activeItemId).toBe('v0');
  });
  it('ACCO-A07-F06 registers live bundles and escapes instance overrides', async () => {
    const element = await mount(0);
    element.locale = 'test';
    element.toolbar = true;
    element.expandMode = 'multiple';
    registerLocale('test', {
      ...accordionEnglish,
      expand: 'ouvrir',
      collapse: 'fermer',
      empty: 'vide',
    });
    await settle(element);
    expect(element.shadowRoot!.textContent).toContain('ouvrir');
    expect(element.shadowRoot!.textContent).toContain('vide');
    element.messages = { empty: '<img src=x>', expand: '' };
    await settle(element);
    expect(element.shadowRoot!.querySelector('img')).toBeNull();
    expect(element.shadowRoot!.textContent).toContain('<img src=x>');
    expect(element.localizedMessages.expand).toBe('');
  });
  it('ACCO-A07-F07 substitutes named placeholders and preserves consumer labels', async () => {
    const element = await mount(2);
    element.regionLabelTemplate = '{index}/{count}: {title}';
    element.toggleLabelTemplate = 'Toggle {title}';
    await settle(element);
    const item = element.getItems()[0]!;
    expect(
      item
        .shadowRoot!.querySelector('[part="panel"]')!
        .getAttribute('aria-label'),
    ).toBe('0/2: Header 0');
    item.setAttribute('aria-label', 'Custom');
    item.requestUpdate();
    await item.updateComplete;
    expect(
      item.shadowRoot!.querySelector('button')!.getAttribute('aria-label'),
    ).toBe('Custom');
    setDevMode(true);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(accordionTemplate('{title} {unknown}', { title: '{literal}' })).toBe(
      '{literal} {unknown}',
    );
    expect(warning).toHaveBeenCalled();
    setDevMode(false);
  });
});
