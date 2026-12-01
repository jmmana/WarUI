import type { Framework } from './examples.js';
import {
  TreeModel,
  renderStateTemplate,
  retryLabel,
  skeletonRowsFor,
  type EmptyChildrenBehavior,
  type TreeRow,
  type TreeStateContext,
  type TreeStateKind,
} from '../../../../packages/core/src/listbox/index.js';

export interface TreeDemoOptions {
  emptyChildrenBehavior?: EmptyChildrenBehavior;
  emptyText?: string;
  failNext?: boolean;
  failureRate?: number;
  friendlyErrors?: boolean;
  retryPlacement?: 'inline' | 'row';
  templateSet?: 'default' | 'skeleton' | 'branded';
  skeletonRows?: number;
  forceState?: 'none' | 'loading' | 'error' | 'empty';
}

/** Reads the docs controls into demo options. Unknown values fall back to the defaults. */
export function demoOptions(
  values: Readonly<Record<string, string | boolean | number>>,
): TreeDemoOptions {
  const pick = <V extends string>(
    value: unknown,
    allowed: readonly V[],
    fallback: V,
  ): V => allowed.find((a) => a === value) ?? fallback;
  const num = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return {
    emptyChildrenBehavior: pick(
      values.emptyChildrenBehavior,
      ['become-leaf', 'show-empty-row'] as const,
      'become-leaf',
    ),
    emptyText:
      typeof values.emptyText === 'string' && values.emptyText !== ''
        ? values.emptyText
        : 'This folder is empty',
    failNext: values.failNext === true,
    failureRate: num(values.failureRate, 0),
    friendlyErrors: values.errorMessageMapper !== 'raw',
    retryPlacement: pick(values.retryPlacement, ['row', 'inline'] as const, 'row'),
    templateSet: pick(
      values.templateSet,
      ['default', 'skeleton', 'branded'] as const,
      'default',
    ),
    skeletonRows: num(values.skeletonRowCount, 3),
    forceState: pick(
      values.forceState,
      ['none', 'loading', 'error', 'empty'] as const,
      'none',
    ),
  };
}

/** Source tabs for the tree examples: only the framework-free core exists so far. */
export function treeSources(snippet: string): Record<Framework, string> {
  const note =
    '// Wrappers are generated from the WarTreeView manifest, which has not shipped yet.\n' +
    '// This example uses the framework-free TreeModel from @warlockcode/warui-core.\n';
  return {
    html: snippet,
    react: note + snippet,
    angular: note + snippet,
    vue: note + snippet,
    blazor: '// WarUI.Blazor does not wrap WarTreeView yet.\n',
  };
}

interface Item {
  name: string;
  folder?: boolean;
}

const CONTENTS: Record<string, readonly Item[] | null> = {
  Projects: [{ name: 'Website', folder: true }, { name: 'Roadmap.md' }],
  Website: [{ name: 'index.html' }, { name: 'styles.css' }],
  'Empty folder': [],
  'Null folder': null,
  Documents: [
    { name: 'Report.pdf' },
    { name: 'Budget.xlsx' },
    { name: 'Notes.txt' },
  ],
  Archive: [{ name: '2023', folder: true }],
  '2023': [],
};

const ROOTS: readonly Item[] = [
  { name: 'Projects', folder: true },
  { name: 'Empty folder', folder: true },
  { name: 'Null folder', folder: true },
  { name: 'Documents', folder: true },
  { name: 'Archive', folder: true },
  { name: 'readme.txt' },
];

/** A mock server: every request takes 400 ms and can be made to fail. */
function server(options: TreeDemoOptions) {
  let failNext = options.failNext === true;
  const rate = Math.min(100, Math.max(0, options.failureRate ?? 0));
  return (
    item: Item,
    signal: AbortSignal,
  ): Promise<readonly Item[] | null | undefined> =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const fail = failNext || Math.random() * 100 < rate;
        failNext = false;
        if (fail) reject(new Error('503 Service Unavailable'));
        else resolve(CONTENTS[item.name]);
      }, 400);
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

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = '',
  attrs: Record<string, string> = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== '') node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

const indent = <E extends HTMLElement>(node: E, depth: number): E => {
  node.style.paddingInlineStart = `${depth * 1.25}rem`;
  return node;
};

type Context = TreeStateContext<Item>;
type Template = (context: Context, text: string) => HTMLElement;
type TemplateSet = Partial<Record<TreeStateKind, Template>>;

function retryButton(context: Context, text = 'Retry'): HTMLButtonElement {
  const button = el('button', text, {
    type: 'button',
    'aria-label': retryLabel(context.node),
  });
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    context.retry();
  });
  return button;
}

function defaultTemplates(
  options: TreeDemoOptions,
): Record<TreeStateKind, Template> {
  return {
    loading: (context, text) =>
      indent(el('div', text, { class: 'war-tree-state' }), context.depth + 1),
    error: (context, text) => {
      const row = indent(
        el('div', '', { class: 'war-tree-state war-tree-error' }),
        context.depth + 1,
      );
      row.append(el('span', text));
      if (options.retryPlacement !== 'inline')
        row.append(' ', retryButton(context));
      return row;
    },
    empty: (context, text) =>
      indent(el('div', text, { class: 'war-tree-state' }), context.depth + 1),
  };
}

function templateSets(
  options: TreeDemoOptions,
): Record<'default' | 'skeleton' | 'branded', TemplateSet> {
  return {
    default: {},
    skeleton: {
      loading: (context) => {
        const box = el('div', '', { 'aria-hidden': 'true' });
        for (const row of skeletonRowsFor(context, options.skeletonRows)) {
          box.append(
            indent(el('div', '', { class: 'war-tree-skeleton' }), row.depth),
          );
        }
        return box;
      },
    },
    branded: {
      loading: (context) =>
        indent(el('div', 'Fetching your files…'), context.depth + 1),
      error: (context) => {
        const row = indent(
          el('div', '', { class: 'war-tree-state war-tree-error' }),
          context.depth + 1,
        );
        row.append(
          el('strong', 'Something went wrong.'),
          ' We could not open this folder. ',
          retryButton(context, 'Try again'),
          ' ',
          el('a', 'Contact support', { href: 'mailto:support@example.com' }),
        );
        return row;
      },
      empty: (context, text) =>
        indent(el('div', `Nothing here yet. ${text}`), context.depth + 1),
    },
  };
}

const CSS = `
.war-tree-state { padding-block: var(--war-space-xs, 0.25rem); }
.war-tree-error { color: var(--war-color-danger, #b00020); }
.war-tree-skeleton { block-size: 0.75rem; margin-block: 0.4rem; margin-inline-end: 2rem; background: var(--war-color-border, #ccc); border-radius: 0.25rem; }
[role="treeitem"] { padding-block: var(--war-space-xs, 0.25rem); cursor: pointer; }
[role="treeitem"]:focus-visible { outline: 2px solid var(--war-color-primary, #0050c8); }
`;

let counter = 0;

/**
 * Renders a flat ARIA tree on top of the core `TreeModel` with the lazy loading states. Empty
 * rows, error rows and skeletons are not tree items.
 */
export function renderTreeDemo(
  target: HTMLElement,
  options: TreeDemoOptions,
): void {
  const uid = `tv${++counter}`;
  const emptyText = options.emptyText ?? 'This folder is empty';
  const tree = el('div', '', { role: 'tree', 'aria-label': 'Files' });
  const status = el('p', '', { role: 'status' });
  const alert = el('p', '', { role: 'alert' });

  const emit = (name: string, detail: unknown): void => {
    target.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  };

  const model: TreeModel<Item> = new TreeModel<Item>(ROOTS, {
    children: () => undefined,
    label: 'name',
    hasLazyChildren: (item) => item.folder === true,
    loadChildren: server(options),
    emptyChildrenBehavior: options.emptyChildrenBehavior ?? 'become-leaf',
    emptyText,
    ...(options.friendlyErrors === false
      ? {}
      : { errorMessage: () => "Couldn't load contents" }),
    onChildrenLoaded: (detail) => {
      status.textContent =
        detail.count === 0
          ? `${detail.node.label}: ${emptyText}`
          : `${detail.node.label}: ${detail.count} items loaded`;
      emit('war-children-loaded', detail);
    },
    onLoadError: (detail) => {
      alert.textContent = `${detail.node.label}: ${model.errorMessageOf(detail.node.id) ?? ''}`;
      emit('war-load-error', detail);
    },
  });

  let rows: TreeRow<Item>[] = [];
  let activeId: string | undefined;

  const paint = (): void => {
    const hadFocus = tree.contains(document.activeElement);
    rows = model.rows();
    if (!rows.some((row) => row.node.id === activeId))
      activeId = rows[0]?.node.id;
    const set = templateSets(options)[options.templateSet ?? 'default'];
    const defaults = defaultTemplates(options);
    const out: HTMLElement[] = [];

    for (const row of rows) {
      const { node } = row;
      const siblings = node.parent ? node.parent.children : model.nodes;
      const item = indent(
        el('div', '', {
          role: 'treeitem',
          'aria-level': String(row.depth + 1),
          'aria-setsize': String(siblings.length),
          'aria-posinset': String(siblings.indexOf(node) + 1),
          'data-id': node.id,
          tabindex: node.id === activeId ? '0' : '-1',
        }),
        row.depth,
      );
      if (row.hasChildren)
        item.setAttribute('aria-expanded', String(row.expanded));
      if (row.loadState === 'loading') item.setAttribute('aria-busy', 'true');
      item.append(
        el('span', row.hasChildren ? (row.expanded ? '▾ ' : '▸ ') : '\u00a0\u00a0', {
          'aria-hidden': 'true',
        }),
        node.label,
      );
      if (row.loadState === 'error')
        item.append(el('span', ' ⚠', { 'aria-hidden': 'true' }));
      out.push(item);

      const forced =
        options.forceState && options.forceState !== 'none' && node.id === activeId
          ? options.forceState
          : undefined;
      const kind: TreeStateKind | undefined =
        forced ??
        (!row.expanded
          ? undefined
          : row.loadState === 'loading'
            ? 'loading'
            : row.loadState === 'error'
              ? 'error'
              : row.showEmptyRow
                ? 'empty'
                : undefined);
      const base = model.stateContext(node.id);
      if (!kind || !base) continue;

      const context: Context = {
        ...base,
        ...(forced === 'error' && !('error' in base)
          ? { error: new Error('Forced error state') }
          : {}),
        retry: () => {
          activeId = node.id;
          base.retry();
        },
      };
      const text =
        kind === 'loading'
          ? 'Loading…'
          : kind === 'error'
            ? (row.errorMessage ?? 'Forced error state')
            : emptyText;
      const custom = set[kind];
      const content = renderStateTemplate<Item, HTMLElement>(
        kind,
        custom ? (c) => custom(c, text) : undefined,
        context,
        (c) => defaults[kind](c, text),
      );
      const holder = el('div', '', {
        role: 'none',
        id: `${uid}-state-${node.id}`,
      });
      holder.append(content);
      if (kind !== 'loading') item.setAttribute('aria-describedby', holder.id);
      if (kind === 'error' && options.retryPlacement === 'inline' && !set.error)
        item.append(' ', retryButton(context));
      out.push(holder);
    }

    tree.replaceChildren(...out);
    const loading = rows.find((row) => row.loadState === 'loading');
    if (loading) {
      alert.textContent = '';
      status.textContent = `Loading ${loading.node.label}…`;
    }
    if (hadFocus && activeId !== undefined)
      tree
        .querySelector<HTMLElement>(`[role="treeitem"][data-id="${activeId}"]`)
        ?.focus();
  };

  const move = (index: number): void => {
    const next = rows[Math.min(rows.length - 1, Math.max(0, index))];
    if (next) {
      activeId = next.node.id;
      paint();
    }
  };

  tree.addEventListener('click', (event) => {
    const clicked = event.target as HTMLElement;
    const item = clicked.closest<HTMLElement>('[role="treeitem"]');
    const id = item?.dataset.id;
    if (!item || !id || clicked.closest('button')) return;
    activeId = id;
    if (rows.find((row) => row.node.id === id)?.hasChildren) model.toggle(id);
    else paint();
  });

  tree.addEventListener('keydown', (event) => {
    const item = event.target as HTMLElement;
    if (item.getAttribute('role') !== 'treeitem') return;
    const index = rows.findIndex((row) => row.node.id === item.dataset.id);
    const row = rows[index];
    if (!row) return;
    const rtl = getComputedStyle(tree).direction === 'rtl';
    const open = rtl ? 'ArrowLeft' : 'ArrowRight';
    const close = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === 'ArrowDown') move(index + 1);
    else if (event.key === 'ArrowUp') move(index - 1);
    else if (event.key === 'Home') move(0);
    else if (event.key === 'End') move(rows.length - 1);
    else if (event.key === open) {
      if (row.hasChildren && !row.expanded) model.expand(row.node.id);
    } else if (event.key === close) {
      if (row.expanded) model.collapse(row.node.id);
      else if (row.node.parent)
        move(rows.findIndex((r) => r.node === row.node.parent));
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (row.hasChildren) model.toggle(row.node.id);
    } else return;
    event.preventDefault();
  });

  target.append(el('style', CSS), tree, status, alert);
  model.onChange(paint);
  paint();
}
