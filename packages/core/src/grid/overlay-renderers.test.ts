import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createOverlay } from './overlay.js';
import { createOverlayHost, type OverlayContext } from './overlay-renderers.js';

type Row = { id: number };
function setup(rows: Row[] = []) {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (row) => row.id,
  });
  const overlay = createOverlay(api, { loadingDelayMs: 0 });
  const container = document.createElement('div');
  document.body.append(container);
  return { api, overlay, container };
}
const base = (s: ReturnType<typeof setup>) => ({
  overlay: s.overlay,
  getDisplayedRowCount: () => s.api.getRowCount(),
});

it('passes type, error, retry and displayedRowCount to each renderer', () => {
  const s = setup();
  const seen: unknown[] = [];
  const retry = vi.fn(() => true);
  const host = createOverlayHost(s.container, {
    ...base(s),
    retry,
    getError: () => ({ error: 'E', message: 'Mapped' }),
    overlayRendererParams: { tag: 1 },
    overlayNoRowsRenderer: (c) => {
      seen.push(c);
      return 'custom empty';
    },
    overlayLoadingRenderer: (c) => {
      seen.push(c);
      return 'custom loading';
    },
  });
  expect(s.container.textContent).toBe('custom empty');
  s.overlay.setLoading(true);
  expect(s.container.textContent).toBe('custom loading');
  const ctx = seen[0] as OverlayContext;
  expect(ctx?.type).toBe('noRows');
  expect(ctx?.displayedRowCount).toBe(0);
  expect(ctx?.params).toEqual({ tag: 1 });
  expect(ctx?.retry()).toBe(true);
  expect((seen[1] as OverlayContext).type).toBe('loading');
  host.dispose();
});

it('wraps content in a live region the author cannot forget', () => {
  const s = setup();
  createOverlayHost(s.container, {
    ...base(s),
    overlayNoRowsRenderer: () => {
      const b = document.createElement('button');
      b.textContent = 'Add';
      return b;
    },
  });
  const region = s.container.firstElementChild!;
  expect(region.getAttribute('role')).toBe('status');
  expect(region.getAttribute('aria-live')).toBe('polite');
  const button = region.querySelector('button')!;
  button.focus();
  expect(document.activeElement).toBe(button);
  expect(button.tabIndex).toBe(0);
});

it('switches renderers at runtime immediately', () => {
  const s = setup();
  const host = createOverlayHost(s.container, {
    ...base(s),
    overlayNoRowsRenderer: () => 'one',
  });
  expect(s.container.textContent).toBe('one');
  host.setRenderers({ overlayNoRowsRenderer: () => 'two' });
  expect(s.container.textContent).toBe('two');
  host.setRenderers({});
  expect(s.container.textContent).toBe('No rows to show');
});

it('disposes the renderer output when the overlay hides', () => {
  const s = setup();
  const dispose = vi.fn();
  const element = document.createElement('i');
  createOverlayHost(s.container, {
    ...base(s),
    overlayNoRowsRenderer: () => ({ element, dispose }),
  });
  expect(dispose).not.toHaveBeenCalled();
  s.api.setRows([{ id: 1 }]);
  expect(dispose).toHaveBeenCalledTimes(1);
  expect(s.container.contains(element)).toBe(false);
});

it('falls back to the default and logs when a renderer throws', () => {
  const s = setup();
  const onRendererError = vi.fn();
  createOverlayHost(s.container, {
    ...base(s),
    onRendererError,
    overlayNoRowsRenderer: () => {
      throw new Error('bad');
    },
  });
  expect(s.container.textContent).toBe('No rows to show');
  expect(onRendererError).toHaveBeenCalledTimes(1);
});

it('uses the default when a renderer returns nothing', () => {
  const s = setup();
  createOverlayHost(s.container, {
    ...base(s),
    overlayNoRowsRenderer: () => undefined,
  });
  expect(s.container.textContent).toBe('No rows to show');
});

it('shows the noMatch renderer with filterActive', () => {
  const s = setup([{ id: 1 }]);
  let ctx: OverlayContext | undefined;
  createOverlayHost(s.container, {
    ...base(s),
    isFilterActive: () => true,
    overlayNoMatchRenderer: (c) => {
      ctx = c;
      return 'none match';
    },
  });
  expect(s.container.textContent).toBe('');
  s.api.setPipeline({ filterText: { columnId: 'id', text: '99' } });
  expect(s.container.textContent).toBe('none match');
  expect(ctx?.filterActive).toBe(true);
  expect(ctx?.type).toBe('noMatch');
});

it('passes the error and message to the error renderer', () => {
  const s = setup();
  let type: 'error' | 'none' = 'none';
  let ctx: OverlayContext | undefined;
  const fake = { ...s.overlay, getOverlay: () => type };
  const host = createOverlayHost(s.container, {
    ...base(s),
    overlay: fake,
    getError: () => ({ error: 'E', message: 'Mapped' }),
    overlayErrorRenderer: (c) => {
      ctx = c;
      return 'x';
    },
  });
  type = 'error';
  host.refresh();
  expect(ctx?.error).toBe('E');
  expect(ctx?.errorMessage).toBe('Mapped');
});

it('uses role=alert for the error overlay', () => {
  const s = setup();
  let type: 'error' | 'none' = 'none';
  const fake = {
    ...s.overlay,
    getOverlay: () => type,
    getOverlayText: () => 'Boom',
  };
  const host = createOverlayHost(s.container, {
    ...base(s),
    overlay: fake,
    overlayErrorRenderer: (c) => `${c.type}:${c.errorMessage}`,
  });
  type = 'error';
  host.refresh();
  const region = s.container.firstElementChild!;
  expect(region.getAttribute('role')).toBe('alert');
  expect(region.textContent).toBe('error:Boom');
});
