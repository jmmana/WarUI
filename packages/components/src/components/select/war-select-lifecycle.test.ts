import { afterEach, describe, expect, it, vi } from 'vitest';
import { create, events, press, settle } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('WarSelect dismissal and focus', () => {
  it('SELE-A11-F21 ignores clicks inside allowed elements', async () => {
    const bar = document.createElement('div');
    bar.className = 'toolbar';
    const button = document.createElement('button');
    bar.append(button);
    document.body.append(bar);
    const el = await create({ options: ['A'], outsideIgnore: ['.toolbar'] });
    el.show();
    await settle(el);
    button.dispatchEvent(
      new Event('pointerdown', { bubbles: true, composed: true }),
    );
    expect(el.open).toBe(true);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(el.open).toBe(false);
  });
  it('SELE-A11-F21 accepts element references', async () => {
    const pane = document.createElement('div');
    document.body.append(pane);
    const el = await create({ options: ['A'], outsideIgnore: [pane] });
    el.show();
    await settle(el);
    pane.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(el.open).toBe(true);
  });
  it('SELE-A11-F23 sends focus to a custom target', async () => {
    const next = document.createElement('button');
    document.body.append(next);
    const el = await create({ options: ['A'], returnFocus: next });
    el.show();
    await settle(el);
    await press(el, 'Escape');
    expect(document.activeElement).toBe(next);
  });
  it('SELE-A11-F23 can skip returning focus', async () => {
    const el = await create({ options: ['A'], returnFocus: false });
    const spy = vi.spyOn(HTMLElement.prototype, 'focus');
    el.show();
    await settle(el);
    spy.mockClear();
    await press(el, 'Escape');
    const trigger = el.shadowRoot!.querySelector('[part=trigger]');
    expect(spy.mock.contexts.includes(trigger as HTMLElement)).toBe(false);
    spy.mockRestore();
  });
  it('SELE-A11-F26 loads only once with loadOnOpen once', async () => {
    const loader = vi.fn(() => Promise.resolve(['A']));
    const el = await create({ options: [], loader, loadOnOpen: 'once' });
    el.show();
    await settle(el);
    el.hide();
    el.show();
    await settle(el);
    expect(loader).toHaveBeenCalledTimes(1);
  });
});

describe('WarSelect key actions', () => {
  it('SELE-A12-F23 emits a cancelable key action', async () => {
    const el = await create({ options: ['A', 'B', 'C'] });
    const seen = events<{ action: string }>(el, 'war-key-action');
    el.show();
    await settle(el);
    await press(el, 'ArrowDown');
    expect(seen.map((e) => e.action)).toEqual(['moveNext']);
  });
  it('SELE-A12-F23 lets the app cancel the action', async () => {
    const el = await create({ options: ['A', 'B', 'C'] });
    el.show();
    await settle(el);
    const before = el.shadowRoot!.querySelector('[aria-selected][data-active]');
    el.addEventListener('war-key-action', (e) => e.preventDefault());
    await press(el, 'ArrowDown');
    expect(el.shadowRoot!.querySelector('[aria-selected][data-active]')).toBe(
      before,
    );
  });
});
