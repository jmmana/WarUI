import { createCellRenderers, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const cells = createCellRenderers(grid, {
  columns: [{
    id: 'name',
    cellRendererParams: { compact: true },
    cellRenderer: (props, container) => {
      // mount your React, Vue, Angular or Svelte component here
      container.textContent = props.formattedValue;
      return { refresh: (next) => { container.textContent = next.formattedValue; }, destroy() {} };
    },
  }],
});
const handle = cells.mount(cell, row, 'name', rowIndex);
handle.refresh(updatedRow);`;

interface User {
  id: number;
  name: string;
  status: string;
}

export default {
  featureId: 'GRID-A07-F16',
  title: 'Custom cell templates',
  description:
    'A User cell rendered by a custom template with an avatar, name and status chip.',
  expectedBehavior:
    'A data update refreshes only the affected cell and the render count increases by one.',
  controls: [
    {
      name: 'compact',
      label: 'Pass compact param',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createCellRenderers',
      description: 'Mounts cell renderers.',
    },
    {
      kind: 'Option',
      name: 'cellRenderer',
      description: 'Renders a cell into a container.',
    },
    {
      kind: 'Option',
      name: 'cellRendererParams',
      description: 'Extra params passed as props.params.',
    },
    {
      kind: 'Type',
      name: 'CellRendererProps',
      description: 'Props identical across frameworks.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    let rows: User[] = [
      { id: 1, name: 'Ada', status: 'online' },
      { id: 2, name: 'Lin', status: 'online' },
      { id: 3, name: 'Eva', status: 'busy' },
    ];
    const grid = createGrid<User>({
      batching: 'sync',
      rows,
      getRowId: (r) => r.id,
      columns: [{ id: 'name', field: 'name', header: 'User' }],
    });
    const draw = (p: {
      row: User;
      params: unknown;
    }): { avatar: HTMLElement; text: HTMLElement; chip: HTMLElement } => {
      const avatar = doc.createElement('span');
      avatar.setAttribute('aria-hidden', 'true');
      const text = doc.createElement('strong');
      const chip = doc.createElement('em');
      avatar.textContent = p.row.name.slice(0, 1);
      text.textContent = p.row.name;
      chip.textContent = ` ${p.row.status}`;
      return { avatar, text, chip };
    };
    const cells = createCellRenderers(grid, {
      columns: [
        {
          id: 'name',
          cellRendererParams: { compact: values.compact === true },
          cellRenderer: (props, container) => {
            const parts = draw(props as { row: User; params: unknown });
            container.replaceChildren(
              parts.avatar,
              ' ',
              parts.text,
              parts.chip,
            );
            container.dataset.compact = String(
              (props as { params?: { compact?: boolean } }).params?.compact ===
                true,
            );
            return {
              refresh(next) {
                const n = draw(next as { row: User; params: unknown });
                container.replaceChildren(n.avatar, ' ', n.text, n.chip);
              },
            };
          },
        },
      ],
    });
    let output: HTMLOutputElement | undefined;
    const mounted = new Map<
      string,
      {
        host: HTMLElement;
        row: User;
        nodes: Node[];
        handle: ReturnType<typeof cells.mount>;
      }
    >();
    const demo = mountGridDemo<User>(target, {
      grid,
      label: 'Users',
      height: 220,
      selection: 'none',
      editable: [],
      hideStatus: true,
      renderCell(host, row, columnId) {
        const key = String(row.id);
        const known = mounted.get(key);
        if (known && known.host === host) {
          if (known.row !== row) {
            known.handle.refresh(row, 0);
            known.row = row;
            known.nodes = [...host.childNodes];
          } else host.append(...known.nodes);
        } else {
          const handle = cells.mount(host, row, columnId, row.id - 1);
          mounted.set(key, { host, row, nodes: [...host.childNodes], handle });
        }
        if (output) output.value = `Renders: ${cells.getRenderCount()}`;
        return true;
      },
    });
    output = demo.output(
      'Render count',
      `Renders: ${cells.getRenderCount()}`,
      'Renders',
    );
    demo.button("Update Ada's status", () => {
      rows = rows.map((r) => (r.id === 1 ? { ...r, status: 'away' } : r));
      grid.setRows(rows);
      demo.refresh();
      if (output) output.value = `Renders: ${cells.getRenderCount()}`;
    });
  },
} satisfies Example;
