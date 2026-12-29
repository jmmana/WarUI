import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../index.js';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const settle = async (grid: WarPropertyGrid) => {
  await new Promise((done) => setTimeout(done));
  await grid.updateComplete;
};

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value: { width: 200, max: 100 },
    descriptors: {
      width: {
        description: 'How wide.',
        validate: (value, object) => [
          ...(Number(value) % 8
            ? []
            : [{ message: 'A round size.', severity: 'warning' as const }]),
          ...(Number(value) > (object as { max: number }).max
            ? [{ message: '<b>Too wide</b>' }]
            : []),
        ],
      },
    },
    descriptionPanel: { showValidation: true },
    ...props,
  });
  await grid.focusProperty('width');
  await settle(grid);
  return grid;
};

const find = (grid: WarPropertyGrid, selector: string) =>
  grid.renderRoot.querySelector<HTMLElement>(selector);
const readMessages = (grid: WarPropertyGrid) =>
  [...grid.renderRoot.querySelectorAll('[part="validation"] li')].map(
    (item) => [
      item.getAttribute('data-severity'),
      item.textContent.replace(/\s+/g, ' ').trim(),
    ],
  );

describe('validation messages in the panel (PROP-A18-F16)', () => {
  it('lists errors before warnings, by icon and words, as text', async () => {
    const grid = await open();
    expect(readMessages(grid)).toEqual([
      ['error', '✖ Error: <b>Too wide</b>'],
      ['warning', '⚠ Warning: A round size.'],
    ]);
    expect(find(grid, '[part="validation"] b')).toBeNull();
  });

  it('follows the value and shows nothing when all is well', async () => {
    const grid = await open();
    grid.value = { width: 99, max: 100 };
    await settle(grid);
    expect(find(grid, '[part="validation"]')).toBeNull();
  });

  it('does not reject a value for a warning', async () => {
    const grid = await open({ value: { width: 16, max: 100 } });
    expect(find(grid, '[part="error"]')).toBeNull();
    expect(await grid.validate()).toEqual([]);
    expect(readMessages(grid)).toEqual([
      ['warning', '⚠ Warning: A round size.'],
    ]);
  });

  it('leaves warnings out on request', async () => {
    const grid = await open({
      descriptionPanel: {
        showValidation: true,
        validationSeverity: 'errors',
      },
    });
    expect(readMessages(grid).map(([severity]) => severity)).toEqual([
      'error',
    ]);
  });

  it('goes before the description, or after it', async () => {
    const order = async (validationPlacement?: 'below') => {
      const grid = await open({
        descriptionPanel: { showValidation: true, validationPlacement },
      });
      const list = find(grid, '[part="validation"]')!;
      const text = find(grid, '[part="description"] p')!;
      return list.compareDocumentPosition(text);
    };
    expect(await order()).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(await order('below')).toBe(Node.DOCUMENT_POSITION_PRECEDING);
  });

  it('is off unless asked', async () => {
    const grid = await open({ descriptionPanel: {} });
    expect(find(grid, '[part="validation"]')).toBeNull();
  });

  it('says it is checking while the change is held', async () => {
    let finish = () => {};
    const grid = await open({
      beforeChange: () => new Promise((done) => (finish = () => done('accept'))),
    });
    void grid.setValue('width', 50);
    await settle(grid);
    expect(find(grid, '[part="validation"]')!.textContent).toContain(
      'Checking…',
    );
    finish();
    await settle(grid);
    expect(find(grid, '[part="validation"]')).toBeNull();
  });
});

describe('late cases of the resizable panel', () => {
  const point = (target: Element, type: string, clientY: number) =>
    target.dispatchEvent(
      new MouseEvent(type, { clientY, buttons: 1, bubbles: true }),
    );

  it('drops a drag whose panel options were removed', async () => {
    const grid = await open({ descriptionPanel: { resizable: true } });
    const resized = vi.fn();
    grid.addEventListener('war-description-panel-resize', resized);
    const splitter = find(grid, '[part="description-splitter"]')!;
    point(splitter, 'pointerdown', 100);
    grid.descriptionPanel = undefined;
    expect(() => point(splitter, 'pointermove', 60)).not.toThrow();
    grid.descriptionPanel = { resizable: true };
    await settle(grid);
    point(find(grid, '[part="description-splitter"]')!, 'pointermove', 40);
    expect(resized).not.toHaveBeenCalled();
  });

  it('falls back to the default for a size that is not a number', async () => {
    const grid = await open({
      descriptionPanel: { resizable: true, size: Number.NaN },
    });
    const splitter = find(grid, '[part="description-splitter"]')!;
    expect(splitter.getAttribute('aria-valuenow')).toBe('76');
  });

  it('gives up the focus when the panel goes before it can take it', async () => {
    const grid = await open({ descriptionPanel: { collapsible: true } });
    find(grid, '[part="description-toggle"]')!.click();
    await settle(grid);
    const pending = grid.focusDescriptionPanel();
    grid.showHelpPanel = false;
    await expect(pending).resolves.toBe(false);
  });
});

describe('a description of spaces only (PROP-A18-F02)', () => {
  it('counts as none, in the panel and beside the name', async () => {
    const grid = await open({
      descriptors: { width: { description: '  \n ' } },
      infoTooltip: { enabled: true },
    });
    expect(find(grid, '[part="description"]')!.textContent).toContain(
      'No description',
    );
    expect(find(grid, '[part="info"]')).toBeNull();
  });
});

describe('faults found by the browser proof', () => {
  it('lets a set size pass the default cap (PROP-A18-F04)', async () => {
    const grid = await open({
      descriptionPanel: { resizable: true, size: 200 },
    });
    const panel = find(grid, '[part="description"]')!;
    expect(panel.style.blockSize).toBe('200px');
    expect(panel.style.maxBlockSize).toBe('none');
  });

  it('wraps a single long word (PROP-A18-F01)', async () => {
    const grid = await open();
    const panel = find(grid, '[part="description"]')!;
    expect(getComputedStyle(panel).overflowWrap).toBe('anywhere');
  });

  it('ends a drag whose release was lost (PROP-A18-F04)', async () => {
    const grid = await open({
      descriptionPanel: { resizable: true, size: 100 },
    });
    const ended = vi.fn();
    grid.addEventListener('war-description-panel-resize-end', ended);
    const splitter = find(grid, '[part="description-splitter"]')!;
    const point = (type: string, clientY: number, buttons: number) =>
      splitter.dispatchEvent(
        new MouseEvent(type, { clientY, buttons, bubbles: true }),
      );
    point('pointerdown', 100, 1);
    point('pointermove', 80, 1);
    point('pointermove', 30, 0);
    point('pointermove', 10, 0);
    await settle(grid);
    expect(ended).toHaveBeenCalledOnce();
    expect(splitter.getAttribute('aria-valuenow')).toBe('120');
  });
});
