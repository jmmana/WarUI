import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountSpeedDial } from './__fixtures__/speed-dial-test-kit.js';
import { renderStaticWarSpeedDial } from './exports.js';

afterEach(() => document.body.replaceChildren());

describe('speed-dial public methods', () => {
  it('opens, closes, toggles and sets the open state', async () => {
    const el = await mountSpeedDial();
    const toggle = vi.fn();
    el.addEventListener('war-toggle', toggle);
    el.toggleDial();
    expect(el.open).toBe(true);
    el.toggleDial();
    expect(el.open).toBe(false);
    el.setOpen(true);
    expect(el.open).toBe(true);
    el.closeDial();
    expect(el.open).toBe(false);
    await el.updateComplete;
    expect(toggle).toHaveBeenCalled();
  });

  it('counts its actions and focuses the trigger', async () => {
    const el = await mountSpeedDial();
    expect(el.getActionCount()).toBe(2);
    el.focusTrigger();
    el.openDial();
    await el.updateComplete;
    el.focusFirstAction();
    expect(el.getActionCount()).toBe(2);
  });

  it('renders reversed actions without losing any', async () => {
    const el = await mountSpeedDial({ reverseActions: true, defaultOpen: true });
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[data-id]')).toHaveLength(2);
  });

  it('renders escaped server markup', () => {
    const html = renderStaticWarSpeedDial({ label: 'A<b>"', icon: '&' });
    expect(html).toContain('slot="fallback"');
    expect(html).not.toContain('<b>');
    expect(html).toContain('&#38;');
  });
});
