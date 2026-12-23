import { afterEach, describe, expect, it } from 'vitest';
import './war-list-box.js';
import type { WarListBox } from './war-list-box.js';
import {
  createListBox,
  getRoot,
  getOptions,
} from './__fixtures__/list-box-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-list-box states', () => {
  it('renders the empty state with its message', async () => {
    const element = await createListBox({
      items: [],
      noResults: 'Nothing here',
    });
    expect(getOptions(element)).toHaveLength(0);
  });

  it('renders loading and error states', async () => {
    const loading = await createListBox({ loading: true });
    expect(
      getRoot(loading).querySelector('.state[role="status"]'),
    ).not.toBeNull();
    const failing = await createListBox({ error: 'Broken' });
    expect(getRoot(failing).textContent).toContain('Broken');
  });

  it('validates required and minimum selection', async () => {
    const element = await createListBox({ required: true, multiple: true });
    expect(element.errors.length).toBeGreaterThan(0);
    element.select('apple');
    expect(element.errors).toEqual([]);
    element.minSelected = 2;
    expect(element.errors.length).toBeGreaterThan(0);
  });

  it('applies a custom validate function', async () => {
    const element = await createListBox({ validate: () => 'Nope' });
    expect(element.errors).toContain('Nope');
  });

  it('resets to its initial value on form reset and honors form disabled', async () => {
    const element = await createListBox({ multiple: true, value: ['apple'] });
    element.select('banana');
    expect(element.dirty).toBe(true);
    element.formResetCallback();
    expect(element.value).toEqual(['apple']);
    element.formDisabledCallback(true);
    element.select('cherry');
    expect(element.value).toEqual(['apple']);
    element.formDisabledCallback(false);
    element.formStateRestoreCallback('cherry');
    expect(element.value).toEqual(['cherry']);
  });

  it('flips checked rows and reports progress', async () => {
    const element = await createListBox({
      items: [
        { value: 'a', text: 'A' },
        { value: 'b', text: 'B' },
      ] as never,
    });
    element.toggleChecked('a');
    expect(element.progress).toBe(0.5);
    element.markRead('b');
  });

  it('shows a summary of the selection', async () => {
    const element = await createListBox({ multiple: true, showSummary: true });
    element.select('apple');
    await element.updateComplete;
    expect(getRoot(element).querySelector('[part="summary"]')).not.toBeNull();
  });
});

describe('war-list-box keyboard', () => {
  const press = async (
    element: WarListBox,
    key: string,
    init: KeyboardEventInit = {},
  ) => {
    getRoot(element)
      .querySelector('.list')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
      );
    await element.updateComplete;
  };
  const focus = async (element: WarListBox) => {
    getRoot(element).querySelector('.list')!.dispatchEvent(new Event('focus'));
    await element.updateComplete;
  };

  it('moves the active option with arrows, Home and End', async () => {
    const element = await createListBox();
    await focus(element);
    await press(element, 'ArrowDown');
    await press(element, 'ArrowDown');
    expect(element.activeIndex).toBe(2);
    await press(element, 'Home');
    expect(element.activeIndex).toBe(0);
    await press(element, 'End');
    expect(element.activeIndex).toBe(3);
  });

  it('wraps around when wrap is on', async () => {
    const element = await createListBox({ wrap: true });
    await focus(element);
    await press(element, 'End');
    await press(element, 'ArrowDown');
    expect(element.activeIndex).toBe(0);
  });

  it('selects the active option with Enter or Space and everything with Ctrl+A', async () => {
    const element = await createListBox({ multiple: true });
    await focus(element);
    await press(element, ' ');
    expect(element.value).toEqual(['apple']);
    await press(element, 'a', { ctrlKey: true });
    expect(element.value).toHaveLength(4);
  });

  it('jumps by type-ahead', async () => {
    const element = await createListBox();
    await focus(element);
    await press(element, 'c');
    expect(element.activeIndex).toBe(2);
  });

  it('expands a tree node with ArrowRight', async () => {
    const element = await createListBox({
      items: [
        {
          value: 'p',
          text: 'Parent',
          children: [{ value: 'c', text: 'Child' }],
        },
      ] as never,
    });
    await focus(element);
    await press(element, 'ArrowRight');
    expect(element.shown.map((e) => e.value)).toContain('c');
  });
});
