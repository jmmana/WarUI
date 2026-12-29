import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../index.js';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value: { width: 1, color: 'ink' },
    descriptors: { width: { description: 'How wide.', docUrl: '/docs/w' } },
    ...props,
  });
  await grid.focusProperty('width');
  await grid.updateComplete;
  const log: unknown[][] = [];
  for (const name of ['resize', 'resize-end', 'collapsed-change'])
    grid.addEventListener(`war-description-panel-${name}`, (event) => {
      log.push([name, (event as CustomEvent<unknown>).detail]);
    });
  return { grid, log };
};

const find = (grid: WarPropertyGrid, selector: string) =>
  grid.renderRoot.querySelector<HTMLElement>(selector)!;
const getPanel = (grid: WarPropertyGrid) => find(grid, '[part="description"]');
const getSplitter = (grid: WarPropertyGrid) =>
  find(grid, '[part="description-splitter"]');
const getToggle = (grid: WarPropertyGrid) =>
  find(grid, '[part="description-toggle"]');
const press = async (
  grid: WarPropertyGrid,
  target: Element,
  key: string,
  extra: KeyboardEventInit = {},
) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...extra,
  });
  target.dispatchEvent(event);
  await new Promise((done) => setTimeout(done));
  await grid.updateComplete;
  return event;
};

describe('war-property-grid: size of the description panel', () => {
  it('PROP-A18-F04 F05 adds nothing unless asked for', async () => {
    const { grid } = await open();
    expect(find(grid, '.help-frame')).toBeNull();
    expect(getPanel(grid).hasAttribute('style')).toBe(false);
  });

  it('PROP-A18-F04 is a separator that keys move within limits', async () => {
    const { grid, log } = await open({
      descriptionPanel: { resizable: true, size: 100, maxSize: 130 },
    });
    const splitter = () => getSplitter(grid);
    expect(splitter().getAttribute('role')).toBe('separator');
    expect(splitter().getAttribute('aria-orientation')).toBe('horizontal');
    expect(splitter().getAttribute('aria-controls')).toBe(getPanel(grid).id);
    expect(splitter().tabIndex).toBe(0);
    const sizes: (string | null)[] = [];
    for (const [key, shiftKey] of [
      ['ArrowUp', false],
      ['ArrowDown', true],
      ['Home', false],
      ['End', false],
    ] as const) {
      await press(grid, splitter(), key, { shiftKey });
      sizes.push(splitter().getAttribute('aria-valuenow'));
    }
    expect(sizes).toEqual(['108', '76', '40', '130']);
    expect(getPanel(grid).style.blockSize).toBe('130px');
    expect(log.slice(0, 2)).toEqual([
      ['resize', { size: 108 }],
      ['resize-end', { size: 108 }],
    ]);
    splitter().dispatchEvent(new MouseEvent('dblclick'));
    await grid.updateComplete;
    expect(splitter().getAttribute('aria-valuenow')).toBe('100');
  });

  it('PROP-A18-F04 drags, and says the end once', async () => {
    const { grid, log } = await open({
      descriptionPanel: { resizable: true, size: 100 },
    });
    const send = (type: string, clientY: number) =>
      getSplitter(grid).dispatchEvent(
        new PointerEvent(type, {
          clientY,
          pointerId: 1,
          buttons: 1,
          cancelable: true,
        }),
      );
    send('pointerdown', 500);
    send('pointermove', 450);
    send('pointermove', 440);
    send('pointerup', 440);
    send('lostpointercapture', 440);
    await grid.updateComplete;
    expect(getPanel(grid).style.blockSize).toBe('160px');
    // The second move falls within the 100 ms of the first.
    expect(log).toEqual([
      ['resize', { size: 150 }],
      ['resize-end', { size: 160 }],
    ]);
  });

  it('PROP-A18-F04 keeps minSize over a smaller maxSize, and warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const { grid } = await open({
      descriptionPanel: { resizable: true, minSize: 200, maxSize: 100 },
    });
    expect(getSplitter(grid).getAttribute('aria-valuenow')).toBe('200');
    expect(warn).toHaveBeenCalled();
  });

  it('PROP-A18-F05 collapses to its bar and keeps the size', async () => {
    const { grid, log } = await open({
      descriptionPanel: {
        resizable: true,
        collapsible: true,
        showTitleWhenCollapsed: true,
      },
    });
    await press(grid, getSplitter(grid), 'ArrowUp');
    const toggle = getToggle(grid);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-controls')).toBe(getPanel(grid).id);
    toggle.click();
    await grid.updateComplete;
    expect(getPanel(grid).hidden).toBe(true);
    expect(getToggle(grid).getAttribute('aria-expanded')).toBe('false');
    expect(getToggle(grid).textContent).toContain('Width');
    expect(getSplitter(grid)).toBeNull();
    expect(await grid.toggleDescriptionPanel()).toBe(true);
    await grid.updateComplete;
    expect(getPanel(grid).style.blockSize).toBe('84px');
    expect(log.at(-1)).toEqual(['collapsed-change', { collapsed: false }]);
  });

  it('PROP-A18-F05 leaves a set `collapsed` to the app', async () => {
    const { grid, log } = await open({
      descriptionPanel: { collapsible: true, collapsed: true },
    });
    expect(getPanel(grid).hidden).toBe(true);
    getToggle(grid).click();
    await grid.updateComplete;
    expect(getPanel(grid).hidden).toBe(true);
    expect(log).toEqual([['collapsed-change', { collapsed: false }]]);
    grid.descriptionPanel = { collapsible: true, collapsed: false };
    await grid.updateComplete;
    expect(getPanel(grid).hidden).toBe(false);
  });

  it('PROP-A18-F21 has no shortcut unless asked for', async () => {
    const { grid } = await open();
    const event = await press(grid, getRow(grid, 'width'), 'F1');
    expect(event.defaultPrevented).toBe(false);
  });

  it('PROP-A18-F21 goes to the panel and Escape comes back', async () => {
    const { grid } = await open({
      keyboard: { helpShortcuts: true },
      descriptionPanel: { collapsible: true },
    });
    await grid.toggleDescriptionPanel();
    await grid.updateComplete;
    const row = getRow(grid, 'width');
    row.focus();
    await press(grid, row, 'F1');
    expect(getPanel(grid).hidden).toBe(false);
    expect(grid.shadowRoot!.activeElement).toBe(getPanel(grid));
    expect(getPanel(grid).tabIndex).toBe(-1);
    await press(grid, getPanel(grid), 'Escape');
    expect(grid.shadowRoot!.activeElement).toBe(row);
    expect(getPanel(grid).hasAttribute('tabindex')).toBe(false);
  });

  it('PROP-A18-F21 takes other keys, opens the docs, says conflicts', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const { grid } = await open({
      resetShortcut: 'F2',
      keyboard: {
        helpShortcuts: { focus: 'F2', collapse: false, docs: 'Alt+D' },
      },
    });
    expect(warn).toHaveBeenCalled();
    const clicks: unknown[] = [];
    grid.addEventListener('war-help-link-click', (event) => {
      event.preventDefault();
      clicks.push((event as CustomEvent<unknown>).detail);
    });
    await press(grid, getRow(grid, 'width'), 'd', { altKey: true });
    expect(clicks).toHaveLength(1);
    expect(
      find(grid, '[part="grid"]').getAttribute('aria-keyshortcuts'),
    ).toContain('Alt+D');
  });

  it('PROP-A18-F21 is a method too', async () => {
    const { grid } = await open();
    expect(await grid.focusDescriptionPanel()).toBe(true);
    expect(grid.shadowRoot!.activeElement).toBe(getPanel(grid));
  });
});
