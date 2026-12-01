import { TreeData } from '@warlockcode/warui-core';
import { renderTree } from './render.js';

interface Service {
  id: string;
  name: string;
}
interface Edge {
  from: string;
  to: string;
  rank: number;
}

/** TREE-A01-F07: 12 nodes and 11 edges, with an editable edges table. */
export function mount(container: HTMLElement): void {
  const nodes: Service[] = Array.from({ length: 12 }, (_, i) => ({
    id: `n${i + 1}`,
    name: `Service ${i + 1}`,
  }));
  const pairs: [string, string][] = [
    ['n1', 'n2'],
    ['n1', 'n3'],
    ['n1', 'n4'],
    ['n2', 'n5'],
    ['n2', 'n6'],
    ['n3', 'n7'],
    ['n3', 'n8'],
    ['n4', 'n9'],
    ['n5', 'n10'],
    ['n6', 'n11'],
    ['n7', 'n12'],
  ];
  let edges: Edge[] = pairs.map(([from, to], i) => ({
    from,
    to,
    rank: pairs.length - i,
  }));
  const tree = new TreeData<Service, Edge>({
    dataShape: 'adjacency',
    nodes,
    edges,
  });

  container.innerHTML = `
    <label><input type="checkbox" data-ctl="rank"> Order siblings by rank</label>
    <label>rootKeys <input data-ctl="roots" placeholder="blank = auto-detect"></label>
    <div data-ctl="tree"></div>
    <table>
      <thead><tr><th>from</th><th>to</th><th>rank</th><th></th></tr></thead>
      <tbody data-ctl="edges"></tbody>
    </table>
    <button type="button" data-ctl="add">Add edge</button>
    <div role="status" data-ctl="status"></div>`;
  const ctl = <E extends HTMLElement>(name: string): E =>
    container.querySelector<E>(`[data-ctl="${name}"]`) as E;
  const byRank = ctl<HTMLInputElement>('rank');
  const rootsInput = ctl<HTMLInputElement>('roots');

  const refresh = (): void => {
    const rootKeys = rootsInput.value
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k !== '');
    tree.setOptions({
      edges: [...edges],
      edgeOrder: byRank.checked ? 'rank' : undefined,
      rootKeys,
    });
    renderTree(ctl('tree'), tree.roots, (s) => s.name);
    const diagnostics = tree.getDiagnostics();
    ctl('status').replaceChildren(
      ...(diagnostics.length === 0
        ? ['No issues']
        : diagnostics.map((d) => `${d.code}: ${d.message}`)
      ).map((text) => {
        const line = document.createElement('div');
        line.textContent = text;
        return line;
      }),
    );
  };

  const renderEdges = (): void => {
    ctl('edges').replaceChildren(
      ...edges.map((edge, index) => {
        const tr = document.createElement('tr');
        for (const field of ['from', 'to', 'rank'] as const) {
          const td = document.createElement('td');
          const input = document.createElement('input');
          input.value = String(edge[field]);
          input.setAttribute('aria-label', `${field} of edge ${index + 1}`);
          input.addEventListener('change', () => {
            if (field === 'rank') edge.rank = Number(input.value);
            else edge[field] = input.value;
            refresh();
          });
          td.append(input);
          tr.append(td);
        }
        const td = document.createElement('td');
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Delete';
        remove.addEventListener('click', () => {
          edges = edges.filter((e) => e !== edge);
          renderEdges();
          refresh();
        });
        td.append(remove);
        tr.append(td);
        return tr;
      }),
    );
  };

  byRank.addEventListener('change', refresh);
  rootsInput.addEventListener('change', refresh);
  ctl('add').addEventListener('click', () => {
    edges = [...edges, { from: 'n1', to: 'n12', rank: edges.length + 1 }];
    renderEdges();
    refresh();
  });
  renderEdges();
  refresh();
}