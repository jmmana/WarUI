import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Item {
  id: string;
  parentId?: string;
  name: string;
  size: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Item>;
  grid.label = 'Files';
  grid.height = 260;
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name', width: 220 },
    { id: 'size', field: 'size', header: 'Size', width: 100 },
  ];
  grid.rowData = [
    { id: 'a', name: 'Documents', size: 0 },
    { id: 'a1', parentId: 'a', name: 'Report.pdf', size: 30 },
    { id: 'a2', parentId: 'a', name: 'Notes.txt', size: 4 },
    { id: 'b', name: 'Pictures', size: 0 },
    { id: 'b1', parentId: 'b', name: 'Beach.png', size: 80 },
  ];
  grid.treeData = {
    getParentId: (row) => row.parentId,
    defaultExpandedLevel: 1,
  };
  target.append(grid);
}
