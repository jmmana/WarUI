import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountDropdown, tick } from './__fixtures__/dropdown-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('dropdown form behavior', () => {
  it('reports dirty, validity and resets to the default value', async () => {
    const { drop, open, item } = await mountDropdown({
      required: true,
      selectable: true,
      defaultValue: '',
    });
    expect(drop.checkValidity()).toBe(false);
    await open();
    item('a').click();
    await tick();
    expect(drop.value).toBe('a');
    expect(drop.checkValidity()).toBe(true);
    expect(drop.dirty).toBe(true);
    const change = vi.fn();
    drop.addEventListener('war-change', change);
    drop.formResetCallback();
    expect(drop.value).toBe('');
    expect(drop.dirty).toBe(false);
    expect(change).toHaveBeenCalled();
  });

  it('toggles all enabled items in multiple mode', async () => {
    const { drop } = await mountDropdown({ multiple: true });
    await drop.toggleAll();
    expect(drop.values).toEqual(['a', 'b']);
    expect(drop.dirty).toBe(true);
    await drop.toggleAll();
    expect(drop.values).toEqual([]);
  });

  it('can veto a change with a cancelable war-before-change', async () => {
    const { drop } = await mountDropdown({ multiple: true });
    drop.addEventListener('war-before-change', (e) => e.preventDefault());
    await drop.toggleAll();
    expect(drop.values).toEqual([]);
  });

  it('can veto a change with the beforeChange guard', async () => {
    const { drop } = await mountDropdown({
      multiple: true,
      beforeChange: () => Promise.resolve(false),
    });
    await drop.toggleAll();
    expect(drop.values).toEqual([]);
  });

  it('caps the selection at maxSelected', async () => {
    const { drop } = await mountDropdown({ multiple: true, maxSelected: 1 });
    await drop.toggleAll();
    expect(drop.values).toHaveLength(1);
  });
});
