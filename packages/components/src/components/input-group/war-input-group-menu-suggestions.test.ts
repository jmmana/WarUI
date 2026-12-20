import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-input-group.js';
import { createInputGroup } from './__fixtures__/input-group-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-input-group menu and suggestions', () => {
  it('opens the menu, runs a choice and closes it', async () => {
    const { g, $ } = await createInputGroup({
      menuItems: [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ],
    });
    const actions: string[] = [];
    g.addEventListener('war-action', (e) =>
      actions.push((e as CustomEvent<{ action: string }>).detail.action),
    );
    $<HTMLButtonElement>('[data-action="menu"]').click();
    await g.updateComplete;
    expect($('[role="menu"]')).not.toBeNull();
    $<HTMLButtonElement>('[data-menu="two"]').click();
    await g.updateComplete;
    expect(actions).toEqual(['two']);
    expect($('[role="menu"]')).toBeNull();
  });

  it('renders a split button with the first menu item as main action', async () => {
    const { $ } = await createInputGroup({
      splitButton: true,
      menuItems: [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ],
    });
    expect($('[data-action="one"]')).not.toBeNull();
    expect($('[data-action="menu"]')).not.toBeNull();
  });

  it('filters static suggestions and picks one with the keyboard', async () => {
    const { g, $, type, key } = await createInputGroup({
      suggestions: ['apple', 'apricot', 'banana'],
    });
    await type('value', 'ap');
    await vi.waitFor(() =>
      expect(g.shadowRoot!.querySelectorAll('[role="option"]').length).toBe(2),
    );
    const input = $('[data-part="value"]');
    key(input, 'ArrowDown');
    key(input, 'ArrowDown');
    await g.updateComplete;
    expect(
      g.shadowRoot!.querySelectorAll('[aria-selected="true"]').length,
    ).toBe(1);
    key(input, 'Enter');
    await g.updateComplete;
    expect(g.value).toBe('apricot');
    expect($('[role="listbox"]')).toBeNull();
  });

  it('loads suggestions from a provider and picks one with the pointer', async () => {
    const { g, $, type } = await createInputGroup({
      provider: (query: string) =>
        Promise.resolve([{ label: `${query}-1` }, { label: `${query}-2` }]),
    });
    await type('value', 'x');
    await vi.waitFor(() => expect($('[role="listbox"]')).not.toBeNull());
    g.shadowRoot!.querySelectorAll('[role="option"]')[1]!.dispatchEvent(
      new Event('pointerdown', { bubbles: true, cancelable: true }),
    );
    await g.updateComplete;
    expect(g.value).toBe('x-2');
  });

  it('closes suggestions with Escape, then clears with a second Escape', async () => {
    const { g, $, type, key } = await createInputGroup({
      suggestions: ['apple'],
      clearable: true,
    });
    await type('value', 'ap');
    await vi.waitFor(() => expect($('[role="listbox"]')).not.toBeNull());
    const input = $('[data-part="value"]');
    key(input, 'Escape');
    await g.updateComplete;
    expect($('[role="listbox"]')).toBeNull();
    key(input, 'Escape');
    await g.updateComplete;
    expect(g.value).toBe('');
  });
});
