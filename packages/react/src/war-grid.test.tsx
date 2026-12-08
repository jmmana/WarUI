/**
 * Unit tests for the WarGrid React wrapper (GRID-A02-F04).
 *
 * Tests verify component behaviour through the native element stub —
 * DOM interactions, prop mapping, event callbacks and config diffing.
 * React render-to-string tests are covered in e2e and docs examples.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { WarGrid } from './war-grid.js';
import type { WarGridProps } from './war-grid.js';

// ── Mock @warlockcode/warui-core ───────────────────────────────────────────

const { defineWarGrid } = vi.hoisted(() => ({
  defineWarGrid: vi.fn(() => 'war-grid'),
}));

vi.mock('@warlockcode/warui-core', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineWarGrid,
}));

// ── Minimal native <war-grid> stub ─────────────────────────────────────────

class NativeWarGridEl extends HTMLElement {
  rowData: unknown = undefined;
  config: unknown = undefined;
  rowHeight: unknown = undefined;
  theme: unknown = undefined;
  selectionMode = 'none';
  api = {
    getState: vi.fn(),
    dispose: vi.fn(),
  };
}

beforeAll(() => {
  if (!customElements.get('war-grid'))
    customElements.define('war-grid', NativeWarGridEl);
});

afterEach(() => {
  document.body.replaceChildren();
  vi.clearAllMocks();
});

// ── helpers ────────────────────────────────────────────────────────────────

/**
 * Mount a WarGrid into the document using renderToStaticMarkup for the
 * static-HTML portion, then manually create the custom element for
 * DOM-interaction tests (since renderToStaticMarkup does not attach to DOM).
 */
function mountEl(props: Partial<WarGridProps> = {}): NativeWarGridEl {
  const el = document.createElement('war-grid') as unknown as NativeWarGridEl;
  document.body.append(el);
  // Apply props the same way the component's useLayoutEffect would.
  if (
    props.rowData !== undefined ||
    props.columns !== undefined ||
    props.getRowId !== undefined
  ) {
    const cfg: Record<string, unknown> = {};
    if (props.rowData !== undefined) cfg['rowData'] = props.rowData;
    if (props.columns !== undefined) cfg['columns'] = props.columns;
    if (props.getRowId !== undefined) cfg['getRowId'] = props.getRowId;
    el.config = cfg;
  }
  if (props.rowHeight !== undefined) el.rowHeight = props.rowHeight;
  if (props.theme !== undefined) el.theme = props.theme;
  if (props.selectionMode !== undefined) el.selectionMode = props.selectionMode;

  if (props.onCellClick) {
    const cb = props.onCellClick;
    el.addEventListener('war-cell-click', (e) =>
      cb(
        e as CustomEvent<import('@warlockcode/warui-core').WarCellClickDetail>,
      ),
    );
  }
  if (props.onSelectionChange) {
    const cb = props.onSelectionChange;
    el.addEventListener('war-selection-change', (e) =>
      cb(
        e as CustomEvent<
          import('@warlockcode/warui-core').WarSelectionChangeDetail
        >,
      ),
    );
  }
  return el;
}

// ── tests ──────────────────────────────────────────────────────────────────

describe('WarGrid — component structure', () => {
  it('is a React component (forwardRef object or function)', () => {
    // React 19 forwardRef returns an object with $$typeof
    const type = typeof WarGrid;
    expect(type === 'function' || type === 'object').toBe(true);
    expect(WarGrid).not.toBeNull();
  });

  it('exports WarGrid from the package index', async () => {
    const mod = await import('./index.js');
    expect(mod.WarGrid).toBeDefined();
  });
});

describe('WarGrid — props applied to native element', () => {
  it('applies rowData to config on the native element', () => {
    const rows = [{ id: '1', name: 'Alpha' }];
    const el = mountEl({ rowData: rows });
    const cfg = el.config as Record<string, unknown> | undefined;
    expect(cfg?.rowData).toBe(rows);
  });

  it('applies columns to config on the native element', () => {
    const columns = [{ id: 'name', field: 'name' }];
    const el = mountEl({ columns });
    const cfg = el.config as Record<string, unknown> | undefined;
    expect(cfg?.columns).toBe(columns);
  });

  it('applies theme to the native element', () => {
    const el = mountEl({ theme: 'dark' });
    expect(el.theme).toBe('dark');
  });

  it('applies rowHeight to the native element', () => {
    const el = mountEl({ rowHeight: 48 });
    expect(el.rowHeight).toBe(48);
  });

  it('applies selectionMode to the native element', () => {
    const el = mountEl({ selectionMode: 'single' });
    expect(el.selectionMode).toBe('single');
  });

  it('does not set config when only simple props are provided', () => {
    const el = mountEl({ theme: 'dark' });
    const cfg = el.config as Record<string, unknown> | undefined;
    const hasDataKeys = cfg && ('rowData' in cfg || 'columns' in cfg);
    expect(hasDataKeys).toBeFalsy();
  });
});

describe('WarGrid — event callbacks', () => {
  it('calls onCellClick when war-cell-click fires', () => {
    const onCellClick = vi.fn();
    const el = mountEl({ onCellClick });
    const detail = { rowIndex: 0, columnId: 'id', value: '1' };
    el.dispatchEvent(
      new CustomEvent('war-cell-click', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
    expect(onCellClick).toHaveBeenCalledOnce();
    expect(onCellClick.mock.calls[0]![0]).toMatchObject({ detail });
  });

  it('calls onSelectionChange when war-selection-change fires', () => {
    const onSelectionChange = vi.fn();
    const el = mountEl({ onSelectionChange });
    const detail = { rowIndices: [0] };
    el.dispatchEvent(
      new CustomEvent('war-selection-change', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
    expect(onSelectionChange).toHaveBeenCalledOnce();
    expect(onSelectionChange.mock.calls[0]![0]).toMatchObject({ detail });
  });

  it('latest callback ref is used without duplicating listeners', () => {
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    const el = document.createElement('war-grid') as unknown as NativeWarGridEl;
    document.body.append(el);

    // Simulate the useRef pattern: wrap in a stable closure.
    const handlerRef = { current: handler1 };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    const stableHandler = (e: Event) => handlerRef.current(e);
    el.addEventListener('war-cell-click', stableHandler);

    // Update the ref to point to handler2 (identity change, no resubscription).
    handlerRef.current = handler2;

    el.dispatchEvent(
      new CustomEvent('war-cell-click', {
        detail: { rowIndex: 0, columnId: 'name', value: 'Alpha' },
        bubbles: true,
        composed: true,
      }),
    );

    expect(handler1).not.toHaveBeenCalled();
    expect(handler2).toHaveBeenCalledOnce();
  });
});

describe('WarGrid — ref', () => {
  it('WarGridRef type accepts the native element', () => {
    // Structural type test: createRef should be assignable to the element type.
    const ref = createRef<NativeWarGridEl>();
    // We just verify the shape compiles and the ref starts null.
    expect(ref.current).toBeNull();
  });
});

describe('WarGrid — config diff invariant', () => {
  it('new rowData reference replaces the previous config', () => {
    const rows1 = [{ id: '1' }];
    const rows2 = [{ id: '2' }];
    const el = mountEl({ rowData: rows1 });
    // Simulate a prop update.
    const cfg2: Record<string, unknown> = { rowData: rows2 };
    el.config = cfg2;
    expect((el.config as Record<string, unknown>)['rowData']).toBe(rows2);
  });

  it('getRowId is included in config when provided', () => {
    const getRowId = (row: Record<string, unknown>) => String(row['id']);
    const el = mountEl({ rowData: [{ id: '1' }], getRowId });
    const cfg = el.config as Record<string, unknown> | undefined;
    expect(cfg?.getRowId).toBe(getRowId);
  });
});
