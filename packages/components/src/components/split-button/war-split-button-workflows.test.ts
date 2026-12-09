import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createSplitButtonController,
  createSplitButtonDriver,
} from './split-button-headless.js';
import './war-split-button.js';
import type { WarSplitButton } from './war-split-button.js';

const items = [
  { id: 'a', label: 'Alpha' },
  { id: 'a', label: 'Duplicate' },
  { id: 'b', label: 'Beta' },
];

async function create(props: Partial<WarSplitButton> = {}) {
  const el = document.createElement('war-split-button') as WarSplitButton;
  Object.assign(el, { label: 'Save', items, transition: 'none', ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('WarSplitButton workflows', () => {
  it('drops duplicates and entries the predicate refuses', async () => {
    const el = await create({ visibleWhen: (item) => item.id !== 'b' });
    const driver = createSplitButtonDriver(el);
    await driver.openMenu();
    expect(driver.itemIds()).toEqual(['a']);
  });

  it('persists the promoted entry', async () => {
    const el = await create({ persistSelectionKey: 'k' });
    await createSplitButtonDriver(el).selectItem('b');
    el.remove();
    const again = await create({ persistSelectionKey: 'k' });
    expect(again.selectedItemId).toBe('b');
  });

  it('submits its form and reports completion', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const submit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submit);
    const el = await create({ type: 'submit', primaryAction: () => {} });
    form.append(el);
    const done = vi.fn();
    el.addEventListener('war-action-complete', done);
    await el.runPrimary();
    expect(submit).toHaveBeenCalledOnce();
    expect(done).toHaveBeenCalledOnce();
  });

  it('warns about conflicting configuration', async () => {
    const el = await create({ label: '', mode: 'button-only' });
    expect(el.diagnostics().warnings).toContain('missing label');
  });

  it('has a headless controller with the same keys', () => {
    const onSelect = vi.fn();
    const controller = createSplitButtonController({ items, onSelect });
    controller.onKeyDown('ArrowDown');
    controller.onKeyDown('End');
    controller.onKeyDown('Enter');
    expect(onSelect).toHaveBeenCalledWith(items[2]);
    expect(controller.getTriggerProps()['aria-expanded']).toBe(false);
  });
});
