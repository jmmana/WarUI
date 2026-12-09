import { createGrid, type ColumnDef } from '@warlockcode/warui-core';
import type { Person } from '../examples/grid/_demo/people.js';

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

export const productColumns = [
  { id: 'id', field: 'id' },
  { id: 'name', field: 'name' },
  { id: 'price', field: 'price' },
  { id: 'stock', field: 'stock' },
] as const satisfies readonly ColumnDef<Product>[];

export function productGrid(count: number, development?: boolean) {
  return createGrid({
    batching: 'sync',
    ...(development === undefined ? {} : { development }),
    columns: productColumns,
    rows: Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      name: `Product ${index + 1}`,
      price: 5 + (index % 25),
      stock: index % 10,
    })),
  });
}

export function action(document: Document, label: string, run: () => void) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  return button;
}

export type GridWorkerCommand =
  { type: 'create'; count: number } | { type: 'dispose' };

export type GridWorkerResponse =
  | { type: 'rows'; count: number; rows: readonly Person[] }
  | { type: 'disposed'; message: string };
