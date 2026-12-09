import {
  defineWarGrid,
  type WarGridElement,
  type WarGridServerRequest,
} from '@warlockcode/warui-core';

interface Product {
  id: number;
  name: string;
  category: string;
}

const kinds = ['Chair', 'Desk', 'Lamp', 'Shelf'];
const products: Product[] = Array.from({ length: 300 }, (_, i) => ({
  id: i + 1,
  name: `${kinds[i % kinds.length]} ${i + 1}`,
  category: ['Office', 'Home', 'Outdoor'][i % 3]!,
}));

// Stands for your endpoint: it filters and pages on the server.
async function loadProducts({
  filterModel,
  quickFilter,
  pageIndex,
  pageSize,
}: WarGridServerRequest) {
  await new Promise((done) => setTimeout(done, 300));
  const has = (value: unknown, text: string) =>
    String(value).toLowerCase().includes(text.toLowerCase());
  const found = products.filter(
    (row) =>
      Object.entries(filterModel).every(([id, text]) =>
        has(row[id as keyof Product], text),
      ) &&
      (!quickFilter || has(`${row.name} ${row.category}`, quickFilter)),
  );
  const start = pageIndex * pageSize;
  return {
    rows: found.slice(start, start + pageSize),
    totalCount: found.length,
  };
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Product>;
  grid.label = 'Products';
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name', width: 220 },
    { id: 'category', field: 'category', header: 'Category', width: 180 },
  ];
  grid.filterable = true;
  grid.toolbar = { search: true };
  grid.serverData = { load: loadProducts, pageSize: 10 };
  target.append(grid);
}
