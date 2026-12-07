import { describe, expect, it, vi } from 'vitest';
import { createJsxCellEditor, createJsxCellRenderer } from './jsx-cells.js';

describe('GRID-A02-F06 JSX cells', () => {
  const root = { render: vi.fn(), unmount: vi.fn() };

  it('reuses the root on refresh and unmounts later', async () => {
    const renderer = createJsxCellRenderer(
      () => root,
      (p) => p.formattedValue,
    );
    const props = { formattedValue: 'Ada' } as Parameters<typeof renderer>[0];
    const instance = renderer(props, document.createElement('div'));
    if (!instance) throw new Error('no instance');
    instance.refresh?.({ ...props, formattedValue: 'Bob' });
    instance.destroy?.();
    await Promise.resolve();
    expect(root.render).toHaveBeenLastCalledWith('Bob');
    expect(root.unmount).toHaveBeenCalled();
  });

  it('mounts and removes an editor', async () => {
    const container = document.createElement('div');
    const unmount = createJsxCellEditor(
      () => root,
      (p) => p.value,
    )(container, {
      value: 'x',
      label: 'Name',
      commit: vi.fn(),
      cancel: vi.fn(),
    });
    unmount();
    await Promise.resolve();
    expect(container.childElementCount).toBe(0);
  });
});
