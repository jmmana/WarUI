import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import type { WindowResult } from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function make(
  extra: {
    placeholderStyle?: 'skeleton' | 'text' | 'none';
    placeholderRenderer?: (c: {
      index: number;
      loadState: 'loading' | 'error';
    }) => string;
  } = {},
) {
  const pending: {
    resolve: (r: WindowResult<Row>) => void;
    reject: (e: unknown) => void;
  }[] = [];
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: {
      fetchWindow: () =>
        new Promise<WindowResult<Row>>((resolve, reject) =>
          pending.push({ resolve, reject }),
        ),
    },
    ...extra,
  });
  return { api, pending };
}

it('reports loading placeholders that are never selectable or editable', () => {
  const { api } = make();
  api.requestWindow(0, 3);
  const placeholder = api.getPlaceholder(1);
  expect(placeholder).toMatchObject({
    index: 1,
    loadState: 'loading',
    style: 'skeleton',
    text: '',
    label: 'Loading',
    className: 'war-row--loading',
    selectable: false,
    editable: false,
  });
  expect(api.getRemoteRowNode(1)).toEqual({ index: 1, loadState: 'loading' });
});

it('replaces placeholders with loaded rows in place', async () => {
  const { api, pending } = make();
  api.requestWindow(0, 2);
  pending[0]?.resolve({ rows: [{ id: 0 }, { id: 1 }], totalCount: 2 });
  await settle();
  expect(api.getPlaceholder(0)).toBeUndefined();
  expect(api.getRemoteRowNode(1)).toEqual({
    index: 1,
    loadState: 'loaded',
    data: { id: 1 },
  });
});

it('switches to the error state when a block fails and clears it on retry', async () => {
  const { api, pending } = make();
  api.requestWindow(0, 2);
  pending[0]?.reject(new Error('offline'));
  await settle();
  expect(api.getPlaceholder(0)).toMatchObject({
    loadState: 'error',
    className: 'war-row--error',
    text: 'Failed to load',
  });
  api.requestWindow(0, 2);
  expect(api.getPlaceholder(0)?.loadState).toBe('loading');
});

it('supports text and none styles and a custom renderer', () => {
  expect(
    (() => {
      const { api } = make({ placeholderStyle: 'text' });
      return api.getPlaceholder(0)?.text;
    })(),
  ).toBe('Loading…');
  expect(make({ placeholderStyle: 'none' }).api.getPlaceholder(0)?.style).toBe(
    'none',
  );
  const renderer = vi.fn(({ index }: { index: number }) => `Row ${index}`);
  const { api } = make({ placeholderRenderer: renderer });
  expect(api.getPlaceholder(4)?.text).toBe('Row 4');
  expect(renderer).toHaveBeenCalledWith({ index: 4, loadState: 'loading' });
});

it('falls back to default text when the renderer throws and validates options', () => {
  const { api } = make({
    placeholderStyle: 'text',
    placeholderRenderer: () => {
      throw new Error('bad');
    },
  });
  expect(api.getPlaceholder(0)?.text).toBe('Loading…');
  expect(() =>
    createGrid<Row>({
      rows: [],
      columns,
      placeholderStyle: 'bogus' as unknown as 'text',
    }),
  ).toThrow(GridConfigError);
  expect(() =>
    createGrid<Row>({ rows: [], columns }).getPlaceholder(0),
  ).toThrow(GridConfigError);
});
