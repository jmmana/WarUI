import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-split-button.js';
import type { WarSplitButton } from './war-split-button.js';

afterEach(() => document.body.replaceChildren());

const tick = () => new Promise((done) => setTimeout(done, 5));
const items = [
  { id: 'publish', label: 'Publish now' },
  { id: 'discard', label: 'Discard', confirmMessage: 'Sure?' },
];

async function make(props: Partial<WarSplitButton> = {}, children = '') {
  const split = document.createElement('war-split-button') as WarSplitButton;
  split.innerHTML = children;
  Object.assign(split, { transition: 'none', label: 'Save' }, props);
  document.body.append(split);
  await split.updateComplete;
  await tick();
  const $ = <T extends HTMLElement = HTMLButtonElement>(selector: string) =>
    split.shadowRoot!.querySelector<T>(selector)!;
  const events: string[] = [];
  for (const type of ['click', 'toggle', 'open', 'close', 'action-error'])
    split.addEventListener(`war-${type}`, () => events.push(type));
  return { split, $, events };
}

describe('war-split-button', () => {
  it('runs the primary action without opening the menu', async () => {
    const primaryAction = vi.fn();
    const { split, $, events } = await make({ items, primaryAction });
    $('[part="primary-button"]').click();
    await tick();
    expect(primaryAction).toHaveBeenCalledOnce();
    expect(split.open).toBe(false);
    expect(events).toEqual(['click']);
    $('[part~="trigger-button"]').click();
    await tick();
    expect(split.open).toBe(true);
    expect(events).toContain('toggle');
    expect($('[part~="trigger-button"]').getAttribute('aria-controls')).toBe(
      $('[part="panel"]').id,
    );
  });

  it('is busy while the action promise is pending and reports errors', async () => {
    let reject!: (error: Error) => void;
    const { split, $, events } = await make({
      primaryAction: () => new Promise((_, no) => (reject = no)),
      loadingLabel: 'Saving',
    });
    const done = split.runPrimary();
    await split.updateComplete;
    expect($('[part="primary-button"]').textContent).toContain('Saving');
    reject(new Error('offline'));
    await done;
    expect(split.busy).toBe(false);
    expect(events).toContain('action-error');
  });

  it('keeps the menu closed when it is disabled or absent', async () => {
    const { split, $ } = await make({ items, menuDisabled: true });
    expect(await split.show()).toBe(false);
    split.menuDisabled = false;
    split.mode = 'button-only';
    await split.updateComplete;
    expect($('[part~="trigger-button"]')).toBeNull();
    expect(await split.show()).toBe(false);
  });

  it('guards entries and promotes the chosen one', async () => {
    const confirmAction = vi.fn().mockReturnValue(false);
    const { split, $ } = await make({
      items,
      confirmAction,
      promoteOnSelect: true,
    });
    await split.activateItem('discard');
    expect(split.selectedItemId).toBe('');
    await split.activateItem('publish');
    await split.updateComplete;
    expect(split.selectedItemId).toBe('publish');
    expect($('[part="primary-button"]').textContent).toContain('Publish now');
  });

  it('reads war-menu-item children', async () => {
    const { split, $ } = await make(
      {},
      '<war-menu-item item-id="a" destructive>Remove</war-menu-item>',
    );
    await split.show();
    await tick();
    expect($('[data-id="a"]').textContent).toContain('Remove');
    expect($('[data-id="a"]').dataset.itemTone).toBe('danger');
  });
});
