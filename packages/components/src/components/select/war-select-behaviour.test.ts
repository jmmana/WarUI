import { selectStyles } from './select-styles.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  active,
  announced,
  choose,
  create,
  events,
  labels,
  message,
  press,
  settle,
  type,
  value,
} from './select-test-kit.js';
import { position } from './select-position.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const base = {
  anchor: { top: 700, bottom: 740, left: 10, right: 210 },
  panel: { width: 200, height: 250 },
  viewport: { width: 375, height: 768 },
  side: 'bottom' as const,
  align: 'start' as const,
  offset: 4,
  rtl: false,
};
const panel = (el: WarSelect) => $(el, 'panel');
const box = (el: WarSelect, rect: Partial<DOMRect>) =>
  (el.shadowRoot!.querySelector<HTMLElement>('.box')!.getBoundingClientRect =
    () => rect as DOMRect);

describe('WarSelect popup position', () => {
  it('SELE-A10-F01 anchors below the trigger', async () => {
    const el = await create();
    await press(el, 'Enter');
    expect(panel(el).dataset.side).toBe('bottom');
    expect(panel(el).hidden).toBe(false);
  });
  it('SELE-A10-F02 honours the placement', async () => {
    const el = await create({ placement: 'top-end' });
    box(el, { top: 500, bottom: 540, left: 0, right: 200 });
    await press(el, 'Enter');
    expect(panel(el).dataset.side).toBe('top');
    expect(panel(el).dataset.align).toBe('end');
  });
  it('SELE-A10-F03 offsets the panel', async () => {
    const el = await create({ panelOffset: 12 });
    expect(panel(el).getAttribute('style')).toContain('12px');
  });
  it('SELE-A10-F04 matches the trigger width by default', async () => {
    const el = await create();
    expect(panel(el).dataset.width).toBe('trigger');
  });
  it('SELE-A10-F05 can size to its content', async () => {
    const el = await create({ panelWidth: 'auto' });
    expect(panel(el).dataset.width).toBe('auto');
  });
  const css = () => selectStyles.cssText;
  it('SELE-A10-F06 limits the list height and scrolls', () => {
    expect(css()).toContain('--war-select-max-height');
  });
  it('SELE-A10-F07 scrolls the selection into view', async () => {
    const spy = vi.fn();
    HTMLElement.prototype.scrollIntoView = spy;
    const el = await create({ value: 'cherry' });
    await press(el, 'Enter');
    expect(spy).toHaveBeenCalledWith({ block: 'nearest' });
  });
  it('SELE-A10-F08 contains scrolling', () => {
    expect(css()).toContain('overscroll-behavior: contain');
  });
  it('SELE-A10-F11 flips up when there is no room below', async () => {
    expect(position(base).side).toBe('top');
    const el = await create();
    box(el, { top: 700, bottom: 740, left: 0, right: 200 });
    Object.defineProperty(panel(el), 'offsetHeight', { value: 250 });
    await press(el, 'Enter');
    expect(panel(el).dataset.side).toBe('top');
  });
  it('SELE-A10-F12 shifts to stay on screen', () => {
    const anchor = { top: 0, bottom: 40, left: 300, right: 370 };
    expect(position({ ...base, anchor }).shift).toBe(-133);
  });
  it('SELE-A10-F14 fits the available height', () => {
    const anchor = { top: 100, bottom: 140, left: 0, right: 200 };
    const viewport = { width: 375, height: 300 };
    expect(position({ ...base, anchor, viewport }).available).toBe(148);
  });
  it('SELE-A10-F15 repositions on scroll and resize', async () => {
    const el = await create();
    box(el, { top: 10, bottom: 50, left: 0, right: 200 });
    Object.defineProperty(panel(el), 'offsetHeight', { value: 250 });
    await press(el, 'Enter');
    box(el, { top: 700, bottom: 740, left: 0, right: 200 });
    window.dispatchEvent(new Event('scroll'));
    expect(panel(el).dataset.side).toBe('top');
  });
  it('SELE-A10-F19 repositions when content changes', async () => {
    const el = await create();
    await press(el, 'Enter');
    box(el, { top: 700, bottom: 740, left: 0, right: 200 });
    Object.defineProperty(panel(el), 'offsetHeight', { value: 250 });
    el.options = ['x'];
    await settle(el);
    expect(panel(el).dataset.side).toBe('top');
  });
  it('SELE-A10-F21 animates unless motion is reduced', () => {
    expect(css()).toContain('war-select-in');
    expect(css()).toContain('animation: none');
  });
});

describe('WarSelect open and close', () => {
  it('SELE-A11-F06 opens with arrows', async () => {
    const el = await create();
    await press(el, 'ArrowDown');
    expect(el.open).toBe(true);
  });
  it('SELE-A11-F07 opens with Enter and Space', async () => {
    const el = await create();
    await press(el, 'Enter', 'Escape', ' ');
    expect(el.open).toBe(true);
  });
  it('SELE-A11-F08 opens on type-ahead', async () => {
    const el = await create();
    await press(el, 'c');
    expect([el.open, active(el)]).toEqual([true, 'Cherry']);
  });
  it('SELE-A11-F09 closes on Tab', async () => {
    const el = await create();
    await press(el, 'Enter', 'Tab');
    expect(el.open).toBe(false);
  });
  it('SELE-A11-F10 closes when the window loses focus', async () => {
    const el = await create();
    await press(el, 'Enter');
    window.dispatchEvent(new Event('blur'));
    expect(el.open).toBe(false);
  });
  it('SELE-A11-F12 follows the open property', async () => {
    const el = await create();
    el.open = true;
    await settle(el);
    expect($(el, 'trigger').getAttribute('aria-expanded')).toBe('true');
    el.open = false;
    await settle(el);
    expect(panel(el).hidden).toBe(true);
  });
  it('SELE-A11-F13 can start open', async () => {
    const el = await create({ open: true });
    expect(panel(el).hidden).toBe(false);
  });
  it('SELE-A11-F14 opens, closes and toggles from code', async () => {
    const el = await create();
    el.toggle();
    expect(el.open).toBe(true);
    el.toggle();
    expect(el.open).toBe(false);
  });
  it('SELE-A11-F15 focuses the search field', async () => {
    const el = await create({ searchable: true });
    await press(el, 'Enter');
    expect(el.shadowRoot!.activeElement).toBe($(el, 'search'));
  });
  it('SELE-A11-F16 seeds the search from the trigger', async () => {
    const el = await create({ searchable: true });
    await press(el, 'c');
    expect($<HTMLInputElement>(el, 'search').value).toBe('c');
  });
  it('SELE-A11-F17 emits open and close', async () => {
    const el = await create();
    const opened = events(el, 'war-open');
    const closed = events(el, 'war-close');
    el.show();
    el.hide();
    expect([opened.length, closed.length]).toEqual([1, 1]);
  });
  it('SELE-A11-F18 lets listeners veto', async () => {
    const el = await create();
    const veto = (e: Event) => e.preventDefault();
    el.addEventListener('war-before-open', veto);
    el.show();
    expect(el.open).toBe(false);
    el.removeEventListener('war-before-open', veto);
    el.addEventListener('war-before-close', veto);
    el.show();
    el.hide();
    expect(el.open).toBe(true);
  });
  it('SELE-A11-F19 reports why it closed', async () => {
    const el = await create();
    const closed = events<{ reason: string }>(el, 'war-close');
    await press(el, 'Enter', 'Escape', 'Enter', 'Enter', 'Enter', 'Tab');
    document.body.click();
    el.show();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(closed.map((d) => d.reason)).toEqual([
      'escape',
      'select',
      'tab',
      'outside',
    ]);
  });
  it('SELE-A11-F20 stays closed when disabled or read-only', async () => {
    const el = await create({ readonly: true });
    el.show();
    el.readonly = false;
    el.disabled = true;
    el.open = true;
    await settle(el);
    expect(el.open).toBe(false);
  });
});

describe('WarSelect keyboard', () => {
  const many = Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`);
  it('SELE-A12-F03 dismisses with Escape and Tab', async () => {
    const el = await create();
    await press(el, 'Enter', 'Escape');
    expect(el.open).toBe(false);
    await press(el, 'Enter', 'Tab');
    expect(el.open).toBe(false);
  });
  it('SELE-A12-F06 pages', async () => {
    const el = await create({ options: many, pageSize: 5 });
    await press(el, 'Enter', 'PageDown');
    expect(active(el)).toBe('Item 6');
    await press(el, 'PageUp');
    expect(active(el)).toBe('Item 1');
  });
  it('SELE-A12-F07 skips disabled options', async () => {
    const el = await create();
    await press(el, 'Enter', 'ArrowDown', 'ArrowDown');
    expect(active(el)).toBe('Cherry');
  });
  it('SELE-A12-F08 wraps when asked', async () => {
    const el = await create({ wrap: true });
    await press(el, 'Enter', 'ArrowUp');
    expect(active(el)).toBe('Cherry');
    await press(el, 'ArrowDown');
    expect(active(el)).toBe('Apple');
  });
  it('SELE-A12-F10 buffers typed characters', async () => {
    const el = await create();
    await press(el, 'a', 'p', 'r');
    expect(active(el)).toBe('Apricot');
  });
  it('SELE-A12-F11 type-ahead works on the closed trigger', async () => {
    const el = await create({ value: 'apple' });
    await press(el, 'c');
    expect(active(el)).toBe('Cherry');
  });
  it('SELE-A12-F18 crosses groups', async () => {
    const el = await create({
      options: [
        { label: 'A', options: ['one'] },
        { label: 'B', options: ['two'] },
      ],
    });
    await press(el, 'Enter', 'ArrowDown');
    expect(active(el)).toBe('two');
  });
  it('SELE-A12-F19 keeps text keys for the search field', async () => {
    const el = await create({ searchable: true });
    await press(el, 'Enter', 'ArrowDown');
    const space = new KeyboardEvent('keydown', {
      key: ' ',
      cancelable: true,
    });
    $(el, 'search').dispatchEvent(space);
    expect(space.defaultPrevented).toBe(false);
    await press(el, 'Enter');
    expect(el.value).toBe('apricot');
  });
  it('SELE-A12-F25 ignores keys during composition', async () => {
    const el = await create();
    $(el, 'trigger').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }),
    );
    expect(el.open).toBe(false);
  });
});

describe('WarSelect accessibility', () => {
  it('SELE-A13-F07 returns focus after Escape', async () => {
    const el = await create({ searchable: true });
    await press(el, 'Enter', 'Escape');
    expect(el.shadowRoot!.activeElement).toBe($(el, 'trigger'));
  });
  it('SELE-A13-F08 points activedescendant at the active option', async () => {
    const el = await create();
    await press(el, 'Enter', 'ArrowDown');
    const id = $(el, 'trigger').getAttribute('aria-activedescendant')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent.trim()).toBe(
      'Apricot',
    );
  });
  it('SELE-A13-F10 is an editable combobox when searchable', async () => {
    const el = await create({ searchable: true });
    await press(el, 'Enter');
    const input = $(el, 'search');
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    expect(input.getAttribute('aria-activedescendant')).toBeTruthy();
  });
  it('SELE-A13-F11 labels groups', async () => {
    const el = await create({ options: [{ label: 'G', options: ['x'] }] });
    const group = el.shadowRoot!.querySelector('[role=group]')!;
    const id = group.getAttribute('aria-labelledby')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent).toBe('G');
  });
  it('SELE-A13-F13 announces result counts', async () => {
    const el = await create({ searchable: true });
    el.search('ap');
    await settle(el);
    expect(announced(el)).toBe('2 results available');
  });
  it('SELE-A13-F14 announces selection changes', async () => {
    const el = await create();
    await choose(el, 'Cherry');
    expect(announced(el)).toBe('Cherry selected');
    el.clear();
    await settle(el);
    expect(announced(el)).toBe('Selection cleared');
  });
  it('SELE-A13-F16 exposes the no-results state', async () => {
    const el = await create({ searchable: true });
    el.show();
    await settle(el);
    await type(el, 'zzz');
    expect([labels(el), message(el), announced(el)]).toEqual([
      [],
      'No results',
      'No results',
    ]);
    expect(value(el)).toBe('');
  });
});
