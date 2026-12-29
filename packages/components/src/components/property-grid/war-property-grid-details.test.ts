import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  emitKey,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

const listen = (grid: EventTarget, name: string) => {
  const seen: unknown[] = [];
  grid.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

const getPanel = (grid: Parameters<typeof getRoot>[0]) =>
  getRoot(grid).querySelector<HTMLElement>('[part="description"]');

const focusRow = async (
  grid: Parameters<typeof getRoot>[0],
  ...path: string[]
) => {
  getRow(grid, ...path).dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  await grid.updateComplete;
  await grid.updateComplete;
};

describe('war-property-grid descriptions', () => {
  it('PROP-A02-F05 explains the focused row without reading HTML', async () => {
    const grid = await createGrid({
      descriptors: {
        wait: {
          description:
            '**Delay** in `ms`, see [docs](https://example.com) or [no](javascript:alert)',
          descriptionFormat: 'markdown',
        },
        plain: { description: '<img src=x onerror=alert(1)>' },
        bare: {},
      },
      value: { wait: 1, plain: 2, bare: 3 },
    });
    // A11y: the panel is a region; announcing is an option of its own.
    expect(getPanel(grid)!.getAttribute('aria-live')).toBeNull();
    await focusRow(grid, 'wait');
    const panel = getPanel(grid)!;
    expect(
      panel.querySelector('h3 + [part="description-text"] strong')!.textContent,
    ).toBe('Delay');
    expect(panel.querySelector('code')!.textContent).toBe('ms');
    const links = panel.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute('rel')).toBe('noopener noreferrer');
    const described = getEditor(grid, 'wait').getAttribute('aria-describedby')!;
    expect(
      getRoot(grid).getElementById(described.split(' ')[0]!)!.textContent,
    ).toContain('Delay');
    await focusRow(grid, 'plain');
    expect(getPanel(grid)!.querySelector('img')).toBeNull();
    expect(getPanel(grid)!.textContent).toContain('<img src=x');
    await focusRow(grid, 'bare');
    expect(getPanel(grid)!.querySelector('p')!.textContent.trim()).not.toBe('');
    grid.descriptionRenderer = (text) => `custom ${text.length}`;
    await focusRow(grid, 'plain');
    expect(getPanel(grid)!.textContent).toContain('custom 28');
    grid.showHelpPanel = false;
    await grid.updateComplete;
    expect(getPanel(grid)).toBeNull();
  });

  it('PROP-A02-F05 opens a tooltip after 500 ms and closes it on Escape', async () => {
    const grid = await createGrid({
      showDescriptionTooltips: true,
      descriptors: { wait: { description: 'Delay' } },
      value: { wait: 1 },
    });
    vi.useFakeTimers();
    const row = getRow(grid, 'wait');
    row.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    const tip = row.querySelector('.tip')!;
    vi.advanceTimersByTime(499);
    expect(tip.hasAttribute('data-open')).toBe(false);
    vi.advanceTimersByTime(1);
    expect(tip.hasAttribute('data-open')).toBe(true);
    await emitKey(grid, row, 'Escape');
    expect(tip.hasAttribute('data-open')).toBe(false);
  });
});

describe('war-property-grid nested objects and arrays', () => {
  it('PROP-A02-F11 summarises, opens and creates an object', async () => {
    const side = { type: 'number' } as const;
    const grid = await createGrid({
      descriptors: {
        margin: {
          type: 'object',
          summary: '{top} {right}',
          children: { top: side, right: side },
        },
        font: {
          type: 'object',
          expanded: true,
          children: { size: { type: 'number', defaultValue: 12 } },
        },
        shadow: {
          type: 'object',
          children: { blur: { type: 'number', defaultValue: 2 } },
        },
      },
      value: {
        margin: { top: 4, right: 8 },
        font: { size: 10 },
        shadow: null,
      },
    });
    expect(getRow(grid, 'margin').textContent).toContain('4 8');
    expect(getRow(grid, 'font', 'size').getAttribute('aria-level')).toBe('2');
    const opened = listen(grid, 'war-row-expanded');
    const closed = listen(grid, 'war-row-collapsed');
    const toggle = () =>
      getRow(grid, 'margin').querySelector<HTMLElement>('.chevron')!.click();
    toggle();
    await grid.updateComplete;
    expect(opened).toEqual([{ key: 'margin' }]);
    const changes = listen(grid, 'war-change');
    await setEditorValue(grid, getEditor(grid, 'margin', 'top'), '5');
    expect(changes.at(-1)).toMatchObject({ path: ['margin', 'top'] });
    expect(getRow(grid, 'margin').textContent).toContain('5 8');
    toggle();
    await grid.updateComplete;
    expect(closed).toEqual([{ key: 'margin' }]);
    getRow(grid, 'shadow').querySelector<HTMLElement>('.create')!.click();
    await grid.updateComplete;
    expect((grid.value as { shadow: unknown }).shadow).toEqual({ blur: 2 });
  });

  it('PROP-A02-F12 keeps the limits of a list and tells what happened', async () => {
    const grid = await createGrid({
      descriptors: {
        series: {
          type: 'array',
          expanded: true,
          itemLabel: '{name}',
          constraints: { minItems: 1, maxItems: 3 },
          itemDescriptor: {
            type: 'object',
            children: { name: { type: 'string', defaultValue: 'New' } },
          },
        },
        tags: {
          type: 'array',
          constraints: { uniqueItems: true, minItems: 1 },
        },
        none: { type: 'array', constraints: { minItems: 1 } },
      },
      value: {
        series: [{ name: 'Cost' }, { name: 'Gain' }],
        tags: ['a', 'a'],
        none: [],
      },
    });
    expect(getLabels(grid)).toContain('Cost');
    const error = (key: string) =>
      getRow(grid, key).querySelector('[part="error"]')?.textContent?.trim();
    expect(error('tags')).toBe('Items must not repeat');
    expect(error('none')).toBe('At least 1 item');
    const added = listen(grid, 'war-item-added');
    const moved = listen(grid, 'war-item-moved');
    const removed = listen(grid, 'war-item-removed');
    const press = async (label: string) => {
      getRoot(grid)
        .querySelector<HTMLElement>(`[aria-label="${label}"]`)!
        .click();
      await grid.updateComplete;
      await grid.updateComplete;
    };
    await press('Add item to Series');
    expect(added).toEqual([
      { key: 'series', index: 2, value: { name: 'New' } },
    ]);
    const add = getRoot(grid).querySelector<HTMLButtonElement>(
      '[aria-label="Add item to Series"]',
    )!;
    expect(add.disabled).toBe(true);
    expect(add.getAttribute('aria-description')).toBe('At most 3 items');
    await emitKey(grid, getRow(grid, 'series', '0'), 'ArrowDown', {
      altKey: true,
    });
    expect(moved).toEqual([{ key: 'series', fromIndex: 0, toIndex: 1 }]);
    await press('Remove Series Cost');
    expect(removed).toMatchObject([{ key: 'series', index: 1 }]);
  });
});
