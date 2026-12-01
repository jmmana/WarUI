import {
  TreeData,
  type TreeDataNode,
} from '../../../../packages/core/src/tree-view/lazy-tree.js';
import type { Framework } from './examples';

export { TreeData };
export type {
  DataChangeEvent,
  TreeDataNode,
} from '../../../../packages/core/src/tree-view/lazy-tree.js';

export interface DemoNode {
  id: string;
  name: string;
  folder: boolean;
}

/** A tiny in-memory file server. Branches are generated on first read and can be mutated. */
export function createServer() {
  const store = new Map<string, DemoNode[]>();
  let counter = 0;
  const generate = (parent: string): DemoNode[] => {
    if (parent === 'root')
      return ['alpha', 'beta', 'gamma'].map((id) => ({
        id,
        name: id,
        folder: true,
      }));
    if (parent.includes('.txt')) return [];
    const depth = parent.split('/').length;
    const dirs =
      depth < 3
        ? [1, 2].map((i) => ({
            id: `${parent}/dir${i}`,
            name: `dir${i}`,
            folder: true,
          }))
        : [];
    const files = [1, 2].map((i) => ({
      id: `${parent}/file${i}.txt`,
      name: `file${i}.txt`,
      folder: false,
    }));
    return [...dirs, ...files];
  };
  const list = (parent: string): DemoNode[] => {
    let found = store.get(parent);
    if (!found) {
      found = generate(parent);
      store.set(parent, found);
    }
    return found;
  };
  return {
    read: (parent: string): DemoNode[] => list(parent).map((n) => ({ ...n })),
    /** Removes one file, adds a new one and renames another. */
    mutate(parent: string): void {
      const nodes = list(parent);
      const first = nodes.findIndex((n) => !n.folder);
      if (first >= 0) nodes.splice(first, 1);
      counter++;
      nodes.push({
        id: `${parent}/new-${counter}.txt`,
        name: `new-${counter}.txt`,
        folder: false,
      });
      const renamed = nodes.find((n) => !n.folder);
      if (renamed) renamed.name = `${renamed.name.replace(/\*$/, '')}*`;
    },
  };
}

export interface Network {
  latency: number;
  failureRate: number;
}

export function simulateLatency<V>(
  produce: () => V,
  net: Network,
  signal: AbortSignal,
): Promise<V> {
  return new Promise<V>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (Math.random() * 100 < net.failureRate)
        reject(new Error('Simulated server error'));
      else resolve(produce());
    }, net.latency);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

export function createDemoTree(
  server: ReturnType<typeof createServer>,
  net: Network,
  cache = true,
): TreeData<DemoNode> {
  return new TreeData<DemoNode>({
    getKey: (n) => n.id,
    nodeHasChildren: (n) => n.folder,
    cache,
    loadChildren: (n, { signal }) =>
      simulateLatency(() => server.read(n.id), net, signal),
  });
}

export function actionButton(
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

/** Renders a tree with loading rows, error rows with Retry and a live region. */
export function mountTree(
  host: HTMLElement,
  tree: TreeData<DemoNode>,
  label: string,
): { focusedKey: () => string | undefined } {
  const root = document.createElement('div');
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  host.append(root, status);
  let focused: string | undefined;
  root.addEventListener('focusin', (event) => {
    const key = (event.target as HTMLElement).dataset?.key;
    if (key) focused = key;
  });

  const item = (node: TreeDataNode<DemoNode>, level: number): HTMLLIElement => {
    const li = document.createElement('li');
    li.setAttribute('role', 'treeitem');
    li.setAttribute('aria-level', String(level));
    const open = tree.isExpanded(node.key);
    const loading = tree.isLoading(node.key);
    if (node.item.folder) li.setAttribute('aria-expanded', String(open));
    if (loading) li.setAttribute('aria-busy', 'true');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.dataset.key = node.key;
    toggle.textContent = `${node.item.folder ? (open ? '▾' : '▸') : '•'} ${node.item.name}`;
    if (node.item.folder)
      toggle.addEventListener('click', () => {
        if (open) tree.collapse(node.key);
        else void tree.expand(node.key);
      });
    li.append(toggle);
    if (open && loading) {
      const row = document.createElement('span');
      row.setAttribute('role', 'status');
      row.textContent = ' Loading…';
      li.append(row);
    }
    const error = tree.errorOf(node.key);
    if (open && error !== undefined) {
      const row = document.createElement('span');
      row.setAttribute('role', 'alert');
      row.textContent = ` Failed to load: ${error instanceof Error ? error.message : String(error)} `;
      row.append(
        actionButton('Retry', () => {
          tree.retryLoad(node.key).catch(() => undefined);
        }),
      );
      li.append(row);
    }
    if (open && node.children) li.append(list(node.children, level + 1));
    return li;
  };

  const list = (
    nodes: readonly TreeDataNode<DemoNode>[],
    level: number,
  ): HTMLUListElement => {
    const ul = document.createElement('ul');
    ul.setAttribute('role', level === 1 ? 'tree' : 'group');
    if (level === 1) ul.setAttribute('aria-label', label);
    ul.style.listStyle = 'none';
    ul.style.paddingInlineStart = level === 1 ? '0' : '1rem';
    for (const node of nodes) ul.append(item(node, level));
    return ul;
  };

  const draw = (): void => {
    const restore = root.contains(document.activeElement) ? focused : undefined;
    root.replaceChildren(list(tree.roots, 1));
    if (restore)
      root
        .querySelector<HTMLElement>(`[data-key="${CSS.escape(restore)}"]`)
        ?.focus();
  };
  tree.subscribe(draw);
  tree.on('loadingChange', (event) => {
    if (!event.loading && event.count !== undefined)
      status.textContent = `Loaded ${event.count} items`;
  });
  draw();
  return { focusedKey: () => focused };
}

/** Wraps a core snippet in each framework idiom. Wrappers for the tree are not available yet. */
export function coreSources(code: string): Record<Framework, string> {
  const indent = (spaces: number) =>
    code
      .split('\n')
      .map((line) => (line ? ' '.repeat(spaces) + line : line))
      .join('\n');
  return {
    html: `<script type="module">\n${code}\n</script>`,
    react: `import { useEffect } from 'react';\n\nexport function Demo() {\n  useEffect(() => {\n${indent(4)}\n  }, []);\n  return null;\n}`,
    angular: `import { Component, OnInit } from '@angular/core';\n\n@Component({ selector: 'app-demo', standalone: true, template: '' })\nexport class DemoComponent implements OnInit {\n  ngOnInit() {\n${indent(4)}\n  }\n}`,
    vue: `<script setup lang="ts">\nimport { onMounted } from 'vue';\n\nonMounted(() => {\n${indent(2)}\n});\n</script>`,
    blazor: `@* WarUI.Blazor does not expose the tree data API yet.\n   Run this module through IJSRuntime until the wrapper exists. *@\n// demo.js\n${code}`,
  };
}