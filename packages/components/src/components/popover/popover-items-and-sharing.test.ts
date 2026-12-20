import { afterEach, describe, expect, it, vi } from 'vitest';
import { makePopover, wait } from './__fixtures__/popover-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const fruit = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana', disabled: true },
  { id: 'c', label: 'Cherry' },
];

describe('war-popover list keyboard and selection', () => {
  it('moves focus through enabled items with the keyboard', async () => {
    const { pop } = await makePopover({ pattern: 'listbox', items: fruit });
    await pop.show();
    const items = [
      ...pop.shadowRoot!.querySelectorAll<HTMLButtonElement>('[part="item"]'),
    ];
    const press = (key: string, from: HTMLElement) =>
      from.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    items[0]!.focus();
    press('ArrowDown', items[0]!);
    expect(pop.shadowRoot!.activeElement).toBe(items[2]);
    press('ArrowUp', items[2]!);
    expect(pop.shadowRoot!.activeElement).toBe(items[0]);
    press('End', items[0]!);
    expect(pop.shadowRoot!.activeElement).toBe(items[2]);
    press('Home', items[2]!);
    expect(pop.shadowRoot!.activeElement).toBe(items[0]);
    press('c', items[0]!);
    expect(pop.shadowRoot!.activeElement).toBe(items[2]);
  });

  it('selects an item, sets the value and ignores disabled ones', async () => {
    const { pop } = await makePopover({ pattern: 'listbox', items: fruit });
    const picked: string[] = [];
    pop.addEventListener('war-select', (event) =>
      picked.push((event as CustomEvent<{ id: string }>).detail.id),
    );
    await pop.show();
    const items = pop.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '[part="item"]',
    );
    items[1]!.click();
    expect(picked).toEqual([]);
    items[2]!.click();
    await wait();
    expect(picked).toEqual(['c']);
    expect(pop.value).toBe('c');
    expect(pop.open).toBe(false);
  });

  it('reports an action that throws', async () => {
    const { pop, $ } = await makePopover({
      actions: [
        {
          id: 'bad',
          label: 'Bad',
          run: () => {
            throw new Error('boom');
          },
        },
      ],
    });
    await pop.show();
    $('[part="footer"] button').click();
    await wait();
    expect(pop.error).toContain('boom');
  });
});

describe('war-popover picker', () => {
  it('renders a native input and emits change', async () => {
    const { pop, $ } = await makePopover({ picker: 'date', value: '' });
    await pop.show();
    await wait();
    const input = $('[part="picker"]') as HTMLInputElement;
    const values: string[] = [];
    pop.addEventListener('war-change', (event) =>
      values.push((event as CustomEvent<{ value: string }>).detail.value),
    );
    input.value = '2026-12-19';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(pop.value).toBe('2026-12-19');
    expect(values).toEqual(['2026-12-19']);
  });
});

describe('war-popover reporting', () => {
  it('describes changes between calls', async () => {
    const { pop } = await makePopover({ heading: 'One' });
    expect(pop.describeChanges()).toContain('Now:');
    expect(pop.describeChanges()).toBe('No change');
    pop.heading = 'Two';
    expect(pop.describeChanges()).toContain('Was:');
  });

  it('exports tokens and the state snapshot', async () => {
    const { pop } = await makePopover();
    expect(Object.keys(pop.exportTokens())).toContain('--war-popover-radius');
    expect(pop.getState()).toMatchObject({ open: false });
    expect(pop.getStats().reasons).toBeTypeOf('object');
  });

  it('copies the text and shares with a fallback', async () => {
    const { pop } = await makePopover({ heading: 'Hello' });
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    expect(await pop.copy()).toBe(true);
    expect(writeText).toHaveBeenCalled();
    expect(await pop.share()).toBe('copied');
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, share });
    expect(await pop.share()).toBe('shared');
    share.mockRejectedValue(new Error('no'));
    expect(await pop.share()).toBe('failed');
    vi.unstubAllGlobals();
  });

  it('fails to copy when the clipboard rejects', async () => {
    const { pop } = await makePopover();
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: () => Promise.reject(new Error('denied')) },
    });
    expect(await pop.copy('x')).toBe(false);
    vi.unstubAllGlobals();
  });

  it('refreshes lazy content', async () => {
    let calls = 0;
    const { pop } = await makePopover({
      loadContent: () => Promise.resolve(`call ${++calls}`),
    });
    await pop.refresh();
    expect(calls).toBe(1);
  });
});
