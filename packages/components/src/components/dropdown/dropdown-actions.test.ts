import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountDropdown, tick } from './__fixtures__/dropdown-test-kit.js';

afterEach(() => document.body.replaceChildren());

const rows = [
  {
    id: 'doc',
    label: 'Doc',
    actions: [
      { id: 'rename', label: 'Rename' },
      { id: 'delete', label: 'Delete', confirmMessage: 'Sure?', tone: 'danger' },
    ],
  },
  { id: 'two', label: 'Two' },
] as never;

const action = (drop: HTMLElement, id: string) =>
  drop.shadowRoot!.querySelector<HTMLElement>(`[data-action="${id}"]`)!;

describe('dropdown item actions', () => {
  it('fires war-item-action from a secondary button', async () => {
    const { drop, open } = await mountDropdown({ items: rows });
    const seen = vi.fn();
    drop.addEventListener('war-item-action', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    await open();
    action(drop, 'rename').click();
    await tick();
    expect(seen).toHaveBeenCalledWith({ id: 'doc', action: 'rename' });
  });

  it('asks to confirm before running a guarded action', async () => {
    const { drop, open } = await mountDropdown({ items: rows });
    const seen = vi.fn();
    drop.addEventListener('war-item-action', seen);
    await open();
    action(drop, 'delete').click();
    await tick();
    expect(seen).not.toHaveBeenCalled();
    expect(action(drop, 'delete').textContent).toContain('Sure?');
    action(drop, 'delete').click();
    await tick();
    expect(seen).toHaveBeenCalledOnce();
  });

  it('moves between actions with arrows and leaves with Escape', async () => {
    const { drop, open } = await mountDropdown({ items: rows });
    await open();
    const first = action(drop, 'rename');
    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(drop.shadowRoot!.activeElement).toBe(action(drop, 'delete'));
    action(drop, 'delete').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'a', bubbles: true }),
    );
    expect(drop.shadowRoot!.querySelector('[part="action"]')).not.toBeNull();
  });
});
