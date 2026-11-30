import {
  createDockModel,
  dividerBounds,
  resizePair,
  type DockModel,
  type DockNode,
  type DockSplitNode,
  type DockTabsNode,
} from '../../../../packages/core/src/dock/index.ts';

export { createDockModel };
export type { DockModel, DockSplitNode, DockTabsNode };

/** Docs-only DOM view of a DockModel. Not a product component. */
export interface DockViewOptions {
  label?: string;
  showBadges?: boolean;
}

export interface DockView {
  element: HTMLElement;
  setBadges(show: boolean): void;
  destroy(): void;
}

let uid = 0;

function make<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  css = '',
): HTMLElementTagNameMap[K] {
  const element = doc.createElement(tag);
  if (css) element.style.cssText = css;
  return element;
}

const FILL = 'flex:1 1 0;min-inline-size:0;min-block-size:0;position:relative;';

export function mountDock(
  host: HTMLElement,
  model: DockModel,
  options: DockViewOptions = {},
): DockView {
  const doc = host.ownerDocument;
  const prefix = `war-dock-${++uid}`;
  let seq = 0;
  let showBadges = options.showBadges ?? false;

  const root = make(
    doc,
    'div',
    'display:flex;block-size:18rem;border:var(--war-border-width) solid var(--war-color-border)',
  );
  root.setAttribute('role', 'application');
  root.setAttribute('aria-label', options.label ?? 'Dock workspace');

  const rtl = (element: HTMLElement): boolean =>
    doc.defaultView?.getComputedStyle(element).direction === 'rtl';

  const focusKey = (key: string): void => {
    root
      .querySelector<HTMLElement>(`[data-dock-key="${CSS.escape(key)}"]`)
      ?.focus();
  };

  const title = (node: DockNode): string =>
    typeof node.title === 'string' ? node.title : node.id;

  function decorate(el: HTMLElement, node: DockNode): void {
    el.dataset.nodeId = node.id;
    el.dataset.nodeType = node.type;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', title(node));
    if (showBadges) {
      const badge = make(
        doc,
        'span',
        'position:absolute;inset-block-start:0;inset-inline-end:0;z-index:1;font-size:0.7rem;padding-inline:0.25rem;background:var(--war-color-primary);color:var(--war-color-on-primary)',
      );
      badge.textContent = node.type;
      badge.dataset.badge = '';
      el.append(badge);
    }
  }

  function empty(text: string): HTMLElement {
    const zone = make(
      doc,
      'div',
      'flex:1;display:grid;place-items:center;border:2px dashed currentColor;margin:0.25rem;padding:0.5rem',
    );
    zone.dataset.empty = '';
    zone.textContent = text;
    return zone;
  }

  function renderSeparator(
    node: DockSplitNode,
    index: number,
    split: HTMLElement,
    wrappers: HTMLElement[],
  ): HTMLElement {
    const horizontal = node.orientation === 'horizontal';
    const sep = make(
      doc,
      'div',
      `flex:none;background:currentColor;opacity:0.4;touch-action:none;${
        horizontal ? 'inline-size:6px;cursor:col-resize' : 'block-size:6px;cursor:row-resize'
      }`,
    );
    const { min, max } = dividerBounds(node.sizes, index);
    sep.setAttribute('role', 'separator');
    sep.setAttribute('aria-orientation', horizontal ? 'vertical' : 'horizontal');
    sep.setAttribute('aria-label', `Resize panels ${index + 1} and ${index + 2}`);
    sep.setAttribute('aria-valuenow', String(Math.round((node.sizes[index] ?? 0) * 100)));
    sep.setAttribute('aria-valuemin', String(Math.round(min * 100)));
    sep.setAttribute('aria-valuemax', String(Math.round(max * 100)));
    sep.tabIndex = 0;
    sep.dataset.dockKey = `sep:${node.id}:${index}`;

    sep.addEventListener('keydown', (event) => {
      const step = event.shiftKey ? 0.1 : 0.01;
      const flip = horizontal && rtl(sep);
      const forward = horizontal ? (flip ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
      const backward = horizontal ? (flip ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
      const current = node.sizes[index] ?? 0;
      let leading: number;
      if (event.key === forward) leading = current + step;
      else if (event.key === backward) leading = current - step;
      else if (event.key === 'Home') leading = 0;
      else if (event.key === 'End') leading = Infinity;
      else return;
      event.preventDefault();
      model.setSizes(node.id, resizePair(node.sizes, index, leading));
    });

    sep.addEventListener('pointerdown', (event) => {
      const total = split.getBoundingClientRect()[horizontal ? 'width' : 'height'];
      if (total <= 0) return;
      event.preventDefault();
      sep.setPointerCapture(event.pointerId);
      const origin = horizontal ? event.clientX : event.clientY;
      const sign = horizontal && rtl(sep) ? -1 : 1;
      const start = [...node.sizes];
      let latest = start;
      const paint = (sizes: number[]): void =>
        wrappers.forEach((wrapper, k) => {
          wrapper.style.flexGrow = String((sizes[k] ?? 0) * 100);
        });
      const move = (e: PointerEvent): void => {
        const delta = (sign * ((horizontal ? e.clientX : e.clientY) - origin)) / total;
        latest = resizePair(start, index, (start[index] ?? 0) + delta);
        paint(latest);
      };
      const end = (commit: boolean): void => {
        sep.removeEventListener('pointermove', move);
        sep.removeEventListener('pointerup', onUp);
        sep.removeEventListener('pointercancel', onCancel);
        if (commit && latest.some((value, k) => value !== start[k])) {
          // A single layoutChange per drag, emitted when the drag ends.
          model.setSizes(node.id, latest);
        } else paint(start);
      };
      const onUp = (): void => end(true);
      const onCancel = (): void => end(false);
      sep.addEventListener('pointermove', move);
      sep.addEventListener('pointerup', onUp);
      sep.addEventListener('pointercancel', onCancel);
    });
    return sep;
  }

  function renderSplit(node: DockSplitNode): HTMLElement {
    const el = make(
      doc,
      'div',
      `display:flex;flex-direction:${node.orientation === 'horizontal' ? 'row' : 'column'};${FILL}`,
    );
    decorate(el, node);
    if (node.children.length === 0) {
      el.append(empty('Empty layout: drop panes here'));
      return el;
    }
    const wrappers: HTMLElement[] = [];
    node.children.forEach((child, index) => {
      const wrapper = make(
        doc,
        'div',
        `display:flex;flex:${(node.sizes[index] ?? 0) * 100} 1 0%;min-inline-size:0;min-block-size:0;overflow:hidden`,
      );
      wrapper.append(renderNode(child));
      wrappers.push(wrapper);
      el.append(wrapper);
      if (index < node.children.length - 1) {
        el.append(renderSeparator(node, index, el, wrappers));
      }
    });
    return el;
  }

  function renderTabs(node: DockTabsNode): HTMLElement {
    const el = make(doc, 'div', `display:flex;flex-direction:column;${FILL}overflow:hidden`);
    decorate(el, node);
    const base = `${prefix}-${++seq}`;
    const list = make(
      doc,
      'div',
      'display:flex;flex-wrap:wrap;gap:2px;border-block-end:var(--war-border-width) solid var(--war-color-border)',
    );
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', title(node));
    const panels: HTMLElement[] = [];
    const last = node.panes.length - 1;

    node.panes.forEach((pane, index) => {
      const selected = pane.id === node.activePaneId;
      const tab = make(
        doc,
        'button',
        `font:inherit;cursor:pointer;${selected ? 'font-weight:700;text-decoration:underline' : ''}`,
      );
      tab.type = 'button';
      tab.id = `${base}-tab-${index}`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('aria-controls', `${base}-panel-${index}`);
      tab.tabIndex = selected ? 0 : -1;
      tab.dataset.dockKey = `tab:${pane.id}`;
      tab.dataset.paneId = pane.id;
      tab.textContent = pane.title;
      tab.addEventListener('click', () => model.activatePane(pane.id));
      tab.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.shiftKey && (event.key === 'PageUp' || event.key === 'PageDown')) {
          event.preventDefault();
          const to = index + (event.key === 'PageUp' ? -1 : 1);
          if (to >= 0 && to <= last) model.movePane(pane.id, node.id, to);
          return;
        }
        const flip = rtl(tab);
        let target: number;
        if (event.key === 'ArrowRight') target = (index + (flip ? -1 : 1) + node.panes.length) % node.panes.length;
        else if (event.key === 'ArrowLeft') target = (index + (flip ? 1 : -1) + node.panes.length) % node.panes.length;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = last;
        else return;
        event.preventDefault();
        const next = node.panes[target];
        if (!next) return;
        model.activatePane(next.id);
        focusKey(`tab:${next.id}`);
      });
      list.append(tab);

      const panel = make(doc, 'div', 'padding:0.5rem;overflow:auto;flex:1');
      panel.id = `${base}-panel-${index}`;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      panel.hidden = !selected;
      panel.textContent = typeof pane.content === 'string' ? pane.content : `${pane.title} content`;
      panels.push(panel);
    });

    el.append(list, ...panels);
    if (node.panes.length === 0) el.append(empty('Empty tab group'));
    return el;
  }

  function renderNode(node: DockNode): HTMLElement {
    return node.type === 'split' ? renderSplit(node) : renderTabs(node);
  }

  function render(): void {
    const active = doc.activeElement as HTMLElement | null;
    const key = active && root.contains(active) ? active.dataset.dockKey : undefined;
    seq = 0;
    root.replaceChildren(renderNode(model.getLayout().root));
    if (key) focusKey(key);
  }

  host.append(root);
  const unsubscribe = model.on('layoutChange', render);
  render();
  model.markReady();

  return {
    element: root,
    setBadges(show) {
      showBadges = show;
      render();
    },
    destroy() {
      unsubscribe();
      root.remove();
    },
  };
}

export const dockPresets: Record<string, () => unknown> = {
  minimal: () => ({
    version: 1,
    root: {
      type: 'tabs',
      id: 'main',
      title: 'Main',
      panes: [{ id: 'welcome', title: 'Welcome', content: 'A single tab group.' }],
    },
  }),
  'three-region': () => ({
    version: 1,
    root: {
      type: 'split',
      id: 'workspace',
      title: 'Workspace',
      orientation: 'vertical',
      sizes: [0.75, 0.25],
      children: [
        {
          type: 'split',
          id: 'top',
          title: 'Top',
          orientation: 'horizontal',
          sizes: [0.25, 0.75],
          children: [
            { type: 'tabs', id: 'explorer', title: 'Explorer', panes: [{ id: 'files', title: 'Files', content: 'File tree' }] },
            {
              type: 'tabs',
              id: 'editor',
              title: 'Editor',
              panes: [
                { id: 'main-ts', title: 'main.ts', content: 'console.log("hello");' },
                { id: 'readme', title: 'README.md', content: '# WarUI' },
              ],
              activePaneId: 'main-ts',
            },
          ],
        },
        { type: 'tabs', id: 'console', title: 'Console', panes: [{ id: 'output', title: 'Output', content: 'Ready.' }] },
      ],
    },
  }),
  'deeply-nested': () => {
    let node: unknown = {
      type: 'tabs',
      id: 'leaf',
      title: 'Leaf',
      panes: [{ id: 'deep', title: 'Deep pane', content: 'Six levels down.' }],
    };
    for (let level = 6; level >= 1; level--) {
      node = {
        type: 'split',
        id: `level-${level}`,
        title: `Level ${level}`,
        orientation: level % 2 ? 'horizontal' : 'vertical',
        sizes: [0.7, 0.3],
        children: [
          node,
          { type: 'tabs', id: `side-${level}`, title: `Side ${level}`, panes: [{ id: `side-pane-${level}`, title: `Side ${level}` }] },
        ],
      };
    }
    return { version: 1, root: node };
  },
};

export function demoButton(doc: Document, label: string, onClick: () => void): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

export function demoToggle(
  doc: Document,
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
): HTMLLabelElement {
  const wrap = doc.createElement('label');
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  wrap.append(input, ` ${label}`);
  return wrap;
}

export function demoSelect(
  doc: Document,
  label: string,
  options: readonly string[],
  value: string,
  onChange: (value: string) => void,
): HTMLLabelElement {
  const wrap = doc.createElement('label');
  const select = doc.createElement('select');
  for (const option of options) {
    const item = doc.createElement('option');
    item.value = option;
    item.textContent = option;
    item.selected = option === value;
    select.append(item);
  }
  select.addEventListener('change', () => onChange(select.value));
  wrap.append(`${label} `, select);
  return wrap;
}