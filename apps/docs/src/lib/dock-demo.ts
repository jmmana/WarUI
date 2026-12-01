/** Small DOM helpers shared by the WarDockManager live examples. */
import {
  dragDivider,
  splitterAttributes,
  type DockModel,
  type DockNode,
} from '@warlockcode/warui-core';

export function button(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const el = doc.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', onClick);
  return el;
}

export function toggle(
  doc: Document,
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  wrapper.append(input, ` ${label}`);
  return wrapper;
}

export function select(
  doc: Document,
  label: string,
  options: readonly { value: string; label: string }[],
  onChange: (value: string) => void,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  const el = doc.createElement('select');
  for (const option of options) {
    const item = doc.createElement('option');
    item.value = option.value;
    item.textContent = option.label;
    el.append(item);
  }
  el.addEventListener('change', () => onChange(el.value));
  wrapper.append(`${label} `, el);
  return wrapper;
}

export interface SplitView {
  /** Root element; append it to a container with a definite size. */
  element: HTMLElement;
  /** Renders the current model layout. */
  draw(): void;
  setOutlines(on: boolean): void;
  /** Rendered size in px of a pane along its parent split axis. */
  paneSize(paneId: string): number;
}

const SPLITTER_PX = 6;
let viewCounter = 0;

/**
 * Renders a model's split tree with flexbox and draggable splitters. Dragging
 * updates the DOM live and commits one `setSizes` call when the drag ends.
 */
export function createSplitView(doc: Document, model: DockModel): SplitView {
  const prefix = `dock-view-${++viewCounter}`;
  const element = doc.createElement('div');
  element.style.cssText =
    'display:flex;inline-size:100%;block-size:100%;min-inline-size:0;min-block-size:0';
  let outlines = false;

  const label = (node: DockNode): string =>
    typeof node.title === 'string' ? node.title : (node.id ?? node.type);

  const currentSizes = (id: string): number[] => {
    const walk = (node: DockNode): number[] | undefined => {
      if (node.id === id) return [...((node.sizes as number[] | undefined) ?? [])];
      for (const child of node.children ?? []) {
        const found = walk(child);
        if (found) return found;
      }
      return undefined;
    };
    return walk(model.getLayout().root) ?? [];
  };

  const attachDrag = (
    bar: HTMLElement,
    split: DockNode,
    index: number,
    vertical: boolean,
  ): void => {
    const attrs = splitterAttributes(vertical ? 'vertical' : 'horizontal');
    let active:
      | {
          pointerId: number;
          start: number;
          initial: number[];
          current: number[];
          containerPx: number;
          splitterPx: number;
          sign: number;
          container: HTMLElement;
        }
      | undefined;

    const apply = (): void => {
      if (!active) return;
      const panes = Array.from(active.container.children).filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.dataset.paneId !== undefined,
      );
      panes.forEach((pane, i) => {
        pane.style.flex = `${active?.current[i] ?? 1} 1 0`;
      });
      bar.setAttribute(
        'aria-valuenow',
        String(Math.round((active.current[index] ?? 0) * 100)),
      );
    };

    const end = (event: PointerEvent): void => {
      if (!active || event.pointerId !== active.pointerId) return;
      const { current } = active;
      active = undefined;
      element.style.userSelect = '';
      element.style.cursor = '';
      if (bar.isConnected && split.id !== undefined) {
        model.setSizes(split.id, current);
      }
    };

    bar.addEventListener('pointerdown', (event) => {
      if (active || event.button !== 0) return; // ignore a second pointer
      const container = bar.parentElement;
      if (!container) return;
      event.preventDefault();
      const rect = container.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      const initial = currentSizes(split.id ?? '');
      const rtl =
        !vertical &&
        doc.defaultView?.getComputedStyle(container).direction === 'rtl';
      active = {
        pointerId: event.pointerId,
        start: attrs.axis === 'y' ? event.clientY : event.clientX,
        initial,
        current: initial,
        containerPx: vertical ? rect.height : rect.width,
        splitterPx: vertical ? barRect.height : barRect.width,
        sign: rtl ? -1 : 1,
        container,
      };
      bar.setPointerCapture?.(event.pointerId);
      element.style.userSelect = 'none';
      element.style.cursor = attrs.cursor;
    });

    bar.addEventListener('pointermove', (event) => {
      if (!active || event.pointerId !== active.pointerId) return;
      const position = attrs.axis === 'y' ? event.clientY : event.clientX;
      active.current = dragDivider(
        active.initial,
        index,
        (position - active.start) * active.sign,
        active.containerPx,
        active.splitterPx,
      );
      apply();
    });
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
    bar.addEventListener('lostpointercapture', end);
  };

  const renderNode = (node: DockNode): HTMLElement => {
    if (node.type !== 'split') {
      const leaf = doc.createElement('div');
      leaf.dataset.nodeType = node.type;
      leaf.style.cssText =
        'flex:1 1 auto;min-inline-size:0;min-block-size:0;overflow:auto;padding:0.25rem;box-sizing:border-box;border:1px solid currentColor';
      leaf.textContent = label(node);
      return leaf;
    }
    const vertical = node.orientation === 'vertical';
    const attrs = splitterAttributes(vertical ? 'vertical' : 'horizontal');
    const box = doc.createElement('div');
    box.dataset.nodeType = 'split';
    box.dataset.orientation = vertical ? 'vertical' : 'horizontal';
    box.style.cssText = `display:flex;flex:1 1 auto;min-inline-size:0;min-block-size:0;flex-direction:${
      vertical ? 'column' : 'row'
    };${outlines ? 'outline:2px dashed currentColor;outline-offset:-2px' : ''}`;
    const children = node.children ?? [];
    const sizes = (node.sizes as number[] | undefined) ?? [];
    const paneIds = children.map(
      (child, i) => child.id ?? `${node.id ?? 'split'}-${i}`,
    );
    children.forEach((child, index) => {
      if (index > 0) {
        const bar = doc.createElement('div');
        bar.setAttribute('role', 'separator');
        bar.setAttribute('aria-orientation', attrs.ariaOrientation);
        bar.setAttribute('aria-controls', `${prefix}-${paneIds[index - 1]}`);
        bar.setAttribute(
          'aria-label',
          `Resize ${label(children[index - 1] ?? child)} and ${label(child)}`,
        );
        bar.setAttribute('aria-valuemin', '0');
        bar.setAttribute('aria-valuemax', '100');
        bar.setAttribute(
          'aria-valuenow',
          String(Math.round((sizes[index - 1] ?? 0) * 100)),
        );
        bar.tabIndex = 0;
        bar.style.cssText = `flex:none;${
          vertical ? 'block-size' : 'inline-size'
        }:${SPLITTER_PX}px;background:currentColor;opacity:0.35;cursor:${
          attrs.cursor
        };touch-action:none`;
        attachDrag(bar, node, index - 1, vertical);
        box.append(bar);
      }
      const pane = doc.createElement('div');
      pane.id = `${prefix}-${paneIds[index]}`;
      pane.dataset.paneId = paneIds[index] ?? '';
      pane.style.cssText = `display:flex;flex:${
        sizes[index] ?? 1
      } 1 0;min-inline-size:0;min-block-size:0;overflow:hidden`;
      pane.append(renderNode(child));
      box.append(pane);
    });
    return box;
  };

  const draw = (): void => {
    element.replaceChildren(renderNode(model.getLayout().root));
  };

  return {
    element,
    draw,
    setOutlines(on) {
      outlines = on;
      draw();
    },
    paneSize(paneId) {
      const pane = Array.from(
        element.querySelectorAll<HTMLElement>('[data-pane-id]'),
      ).find((el) => el.dataset.paneId === paneId);
      if (!pane) return 0;
      const rect = pane.getBoundingClientRect();
      return Math.round(
        pane.parentElement?.dataset.orientation === 'vertical'
          ? rect.height
          : rect.width,
      );
    },
  };
}