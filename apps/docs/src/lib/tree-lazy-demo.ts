import { TreeModel, type TreeConfig, type TreeLoadState } from '@warlockcode/warui-core';
import type { Framework } from './examples';

export interface DemoItem {
  name: string;
  kids?: DemoItem[];
  lazy?: boolean;
}

export interface DemoTree {
  model: TreeModel<DemoItem>;
  element: HTMLElement;
  focusedId(): string | undefined;
  destroy(): void;
}

type DemoConfig = Omit<
  TreeConfig<DemoItem>,
  'children' | 'label' | 'hasLazyChildren'
>;

/** Reads a control value as a finite number. */
export function num(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/** Resolves after `ms`, or rejects with an AbortError when the signal aborts (mock server). */
export function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      },
      { once: true },
    );
  });
}

/** Children of `prefix`; the children of a root stay lazy so the demo can go one level deeper. */
export function makeItems(prefix: string, count: number, start = 0): DemoItem[] {
  const lazy = prefix.split('/').length < 2;
  return Array.from({ length: count }, (_, i) => ({
    name: `${prefix}/${start + i + 1}`,
    lazy,
  }));
}

export function toolbar(target: HTMLElement): HTMLElement {
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap';
  target.append(bar);
  return bar;
}

export function addButton(
  parent: HTMLElement,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  parent.append(button);
  return button;
}

function errorText(state: TreeLoadState): string {
  const base = state.reason === 'timeout' ? 'Took too long' : 'Failed to load';
  return state.partial ? `${base} (partial results kept)` : base;
}

/** Renders a TreeModel with loading, error and retry rows, a throttled live region and a log. */
export function mountTree(
  target: HTMLElement,
  configure: (log: (message: string) => void) => DemoConfig,
  roots: DemoItem[] = [
    { name: 'Projects', lazy: true },
    { name: 'Archive', lazy: true },
  ],
): DemoTree {
  const element = document.createElement('div');
  const tree = document.createElement('div');
  tree.setAttribute('role', 'tree');
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.style.cssText = 'font-size:12px;opacity:.7;min-height:1.2em';
  const logEl = document.createElement('pre');
  logEl.setAttribute('aria-label', 'Event log');
  logEl.style.cssText = 'font-size:12px;max-height:160px;overflow:auto';
  element.append(tree, status, logEl);
  target.append(element);

  const lines: string[] = [];
  const log = (message: string): void => {
    lines.unshift(`${new Date().toISOString().slice(11, 23)} ${message}`);
    lines.length = Math.min(lines.length, 12);
    logEl.textContent = lines.join('\n');
  };

  const model = new TreeModel<DemoItem>(roots, {
    children: 'kids',
    label: 'name',
    hasLazyChildren: (item) => item.lazy === true,
    ...configure(log),
  });

  let focused: string | undefined;
  tree.addEventListener('focusin', (event) => {
    const row = (event.target as HTMLElement).closest<HTMLElement>('[data-id]');
    if (row?.dataset.id) focused = row.dataset.id;
  });

  const loadingSeen = new Set<string>();
  const paint = (): void => {
    const active = tree.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).closest<HTMLElement>('[data-id]')
          ?.dataset.id
      : undefined;
    tree.replaceChildren();
    for (const row of model.rows()) {
      const id = row.node.id;
      const item = document.createElement('div');
      item.setAttribute('role', 'treeitem');
      item.setAttribute('aria-level', String(row.depth + 1));
      if (row.hasChildren) item.setAttribute('aria-expanded', String(row.expanded));
      if (row.loading) {
        item.setAttribute('aria-busy', 'true');
        loadingSeen.add(id);
      }
      item.dataset.id = id;
      item.style.paddingLeft = `${row.depth * 16}px`;
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.disabled = !row.hasChildren;
      toggle.textContent = row.hasChildren ? (row.expanded ? '▾' : '▸') : '•';
      toggle.setAttribute(
        'aria-label',
        `${row.expanded ? 'Collapse' : 'Expand'} ${row.node.label}`,
      );
      toggle.addEventListener('click', () => model.toggle(id));
      item.append(toggle, ` ${row.node.label}`);
      if (row.loading) item.append(' loading…');
      const state = model.loadState(id);
      if (state.state === 'error') {
        const alert = document.createElement('span');
        alert.setAttribute('role', 'alert');
        alert.textContent = ` ${errorText(state)} `;
        item.append(alert);
        addButton(item, 'Retry', () => void model.load(row.node));
      }
      tree.append(item);
    }
    if (active)
      tree
        .querySelector<HTMLElement>(`[data-id="${active}"] button`)
        ?.focus();
    // One announcement per finished load, not one per streamed batch.
    for (const id of [...loadingSeen]) {
      const state = model.loadState(id).state;
      if (state === 'loading') continue;
      loadingSeen.delete(id);
      const node = model.find(id);
      if (node && state === 'idle' && !node.lazy)
        status.textContent = `Loaded ${node.children.length} items`;
    }
  };
  model.onChange(paint);
  paint();

  return {
    model,
    element,
    focusedId: () => focused,
    destroy() {
      model.dispose();
      element.remove();
    },
  };
}

const indent = (text: string, spaces: number): string =>
  text
    .split('\n')
    .map((line) => (line ? ' '.repeat(spaces) + line : line))
    .join('\n');

/**
 * Builds the per-framework source listings from one core snippet that defines `model`.
 * Blazor has no wrapper for the tree model yet, so it shows the JS-interop entry point.
 */
export function frameworkSources(body: string): Record<Framework, string> {
  const imp = "import { TreeModel } from '@warlockcode/warui-core';";
  return {
    html: `<div id="tree"></div>\n<script type="module">\n${imp}\n\n${body}\n</script>`,
    react: `import { useEffect } from 'react';\n${imp}\n\nexport function LazyTree() {\n  useEffect(() => {\n${indent(body, 4)}\n    return () => model.dispose();\n  }, []);\n  return <div id="tree" />;\n}`,
    angular: `import { AfterViewInit, Component, OnDestroy } from '@angular/core';\n${imp}\n\n@Component({ selector: 'app-lazy-tree', template: '<div id="tree"></div>' })\nexport class LazyTreeComponent implements AfterViewInit, OnDestroy {\n  private dispose = () => {};\n\n  ngAfterViewInit(): void {\n${indent(body, 4)}\n    this.dispose = () => model.dispose();\n  }\n\n  ngOnDestroy(): void {\n    this.dispose();\n  }\n}`,
    vue: `<script setup lang="ts">\nimport { onBeforeUnmount, onMounted } from 'vue';\n${imp}\n\nlet dispose = () => {};\nonMounted(() => {\n${indent(body, 2)}\n  dispose = () => model.dispose();\n});\nonBeforeUnmount(() => dispose());\n</script>\n\n<template><div id="tree" /></template>`,
    blazor: `@* WarUI.Blazor does not wrap the tree model yet. Use the core module through JS interop. *@\n@inject IJSRuntime Js\n\n<div id="tree"></div>\n\n@code {\n    // Import '@warlockcode/warui-core' with Js.InvokeAsync<IJSObjectReference>("import", ...)\n    // and run the snippet from the HTML tab, then call model.dispose() in DisposeAsync.\n}`,
  };
}