import { TreeData } from '@warlockcode/warui-core';
import { renderTree } from './render.js';

interface Row {
  id: string;
  parentId: string | null;
}

const base: Row[] = [
  { id: 'root', parentId: null },
  { id: 'a', parentId: 'root' },
  { id: 'a1', parentId: 'a' },
  { id: 'a2', parentId: 'a' },
  { id: 'b', parentId: 'root' },
  { id: 'b1', parentId: 'b' },
  { id: 'b2', parentId: 'b' },
  { id: 'c', parentId: 'root' },
];

/** TREE-A01-F08: inject a cycle, an orphan or a duplicate key and read the diagnostics. */
export function mount(container: HTMLElement): void {
  const injected = new Set<'cycle' | 'orphan' | 'duplicate'>();
  const rows = (): Row[] => {
    let out = base.map((r) =>
      injected.has('cycle') && r.id === 'a' ? { ...r, parentId: 'a1' } : r,
    );
    if (injected.has('orphan')) out = [...out, { id: 'x', parentId: 'ghost' }];
    if (injected.has('duplicate')) out = [...out, { id: 'b1', parentId: 'c' }];
    return out;
  };
  const tree = new TreeData<Row>({ dataShape: 'flat', nodes: base });

  container.innerHTML = `
    <button type="button" data-inject="cycle">Inject a cycle</button>
    <button type="button" data-inject="orphan">Inject an orphan</button>
    <button type="button" data-inject="duplicate">Inject a duplicate key</button>
    <button type="button" data-ctl="reset">Reset</button>
    <label>cyclePolicy
      <select data-ctl="policy">
        <option value="breakAtEntry">breakAtEntry</option>
        <option value="reject">reject</option>
      </select>
    </label>
    <label><input type="checkbox" data-ctl="validate" checked> validate</label>
    <p data-ctl="warn" hidden>With validate off, invalid input has undefined behaviour.</p>
    <div data-ctl="tree"></div>
    <div role="status" data-ctl="status"></div>`;
  const ctl = <E extends HTMLElement>(name: string): E =>
    container.querySelector<E>(`[data-ctl="${name}"]`) as E;
  const policy = ctl<HTMLSelectElement>('policy');
  const validate = ctl<HTMLInputElement>('validate');

  const refresh = (): void => {
    ctl('warn').hidden = validate.checked;
    tree.setOptions({
      nodes: rows(),
      validate: validate.checked,
      cyclePolicy: policy.value as 'breakAtEntry' | 'reject',
    });
    renderTree(ctl('tree'), tree.roots, (r) => r.id);
    const diagnostics = tree.getDiagnostics();
    ctl('status').replaceChildren(
      ...(diagnostics.length === 0
        ? ['No issues']
        : diagnostics.map(
            (d) => `${d.severity} ${d.code} [${d.keys.join(', ')}]: ${d.message}`,
          )
      ).map((text) => {
        const line = document.createElement('div');
        line.textContent = text;
        return line;
      }),
    );
  };

  container
    .querySelectorAll<HTMLButtonElement>('[data-inject]')
    .forEach((button) =>
      button.addEventListener('click', () => {
        injected.add(button.dataset['inject'] as 'cycle' | 'orphan' | 'duplicate');
        refresh();
      }),
    );
  ctl('reset').addEventListener('click', () => {
    injected.clear();
    refresh();
  });
  policy.addEventListener('change', refresh);
  validate.addEventListener('change', refresh);
  refresh();
}