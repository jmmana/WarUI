import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  emitKey,
  getEditor,
  getLabels,
  getRoot,
  getRow,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

const listen = (grid: EventTarget, name: string) => {
  const seen: unknown[] = [];
  grid.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

describe('war-property-grid visibility and editability', () => {
  it('PROP-A02-F09 shows and hides by rule without touching values', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await createGrid({
      descriptors: {
        border: {},
        width: {
          visibleWhen: (o, d) =>
            (o as { border: boolean }).border && d !== undefined,
        },
        secret: { visible: false, visibleWhen: () => true },
        broken: {
          visibleWhen: () => {
            throw new Error('no');
          },
        },
      },
      value: { border: true, width: 2, secret: 's', broken: 1 },
    });
    expect(getLabels(grid)).toEqual(['Border', 'Width', 'Broken']);
    const changes = listen(grid, 'war-visibility-change');
    getRow(grid, 'width').focus();
    await grid.setValue('border', false);
    await grid.updateComplete;
    await settle();
    expect(changes).toEqual([{ shown: [], hidden: ['width'] }]);
    expect(getRoot(grid).activeElement).toBe(getRow(grid, 'broken'));
    expect(grid.value).toMatchObject({ width: 2 });
    await grid.setValue('border', true);
    await grid.updateComplete;
    await settle();
    expect(changes.at(-1)).toEqual({ shown: ['width'], hidden: [] });
    grid.showHiddenProperties = true;
    await grid.updateComplete;
    expect(getRow(grid, 'secret').getAttribute('part')).toContain('hidden');
    expect(getRow(grid, 'secret').textContent).toContain('hidden');
  });

  it('PROP-A02-F10 locks by rule, says why and lets the value be read', async () => {
    const write = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: write },
    });
    const locked = (o: object) => (o as { status: string }).status === 'sent';
    const grid = await createGrid({
      descriptors: {
        status: { options: ['open', 'sent'] },
        discount: { readOnlyWhen: locked, readOnlyReason: 'Already sent' },
        urgent: { readOnlyWhen: locked },
        box: { properties: { inner: {} }, readOnlyWhen: locked },
      },
      value: {
        status: 'open',
        discount: 5,
        urgent: false,
        box: { inner: 'a' },
      },
    });
    const discount = () => getEditor(grid, 'discount');
    discount().value = '9';
    discount().dispatchEvent(new Event('input', { bubbles: true }));
    await grid.setValue('status', 'sent');
    await grid.updateComplete;
    expect(discount().value).toBe('5');
    expect(discount().readOnly).toBe(true);
    const reason = discount().getAttribute('aria-describedby')!;
    expect(getRoot(grid).getElementById(reason)!.textContent).toBe(
      'Already sent',
    );
    const box = getEditor(grid, 'urgent');
    expect([box.disabled, box.getAttribute('aria-readonly')]).toEqual([
      false,
      'true',
    ]);
    box.click();
    expect(box.checked).toBe(false);
    await grid.expandToPath('box.inner');
    await grid.updateComplete;
    expect(getEditor(grid, 'box', 'inner').readOnly).toBe(true);
    await emitKey(grid, getRow(grid, 'discount'), 'c', { ctrlKey: true });
    expect(write).toHaveBeenCalledWith('5');
    grid.readOnly = true;
    await grid.updateComplete;
    expect(getEditor(grid, 'status').getAttribute('aria-readonly')).toBe(
      'true',
    );
  });
});
