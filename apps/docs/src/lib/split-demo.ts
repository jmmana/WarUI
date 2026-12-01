/**
 * DOM view for one splitter, shared by the DOCK-A02 live examples. All resize
 * behaviour comes from createSplitResizer in @warlockcode/warui-core; this file
 * only draws it and forwards pointer, keyboard and double-click input.
 */
import {
  createSplitResizer,
  type SplitResizer,
  type SplitResizerOptions,
} from '@warlockcode/warui-core';

const HANDLE = 6;

export interface SplitViewOptions extends SplitResizerOptions {
  orientation: 'horizontal' | 'vertical';
  /** Size across the split axis, in px. */
  thickness: number;
  /** Called when the pane sizes actually change (a "reflow"). */
  onReflow?: (() => void) | undefined;
  /** Show the "release to collapse" indicator. Default true. */
  showCollapsePreview?: boolean | undefined;
  /** Animate size changes outside of drags. */
  animate?: boolean | undefined;
}

export interface SplitView {
  element: HTMLElement;
  splitter: HTMLElement;
  resizer: SplitResizer;
}

export function createSplitView(doc: Document, options: SplitViewOptions): SplitView {
  const resizer = createSplitResizer(options);
  const horizontal = options.orientation === 'horizontal';
  const main = horizontal ? 'width' : 'height';
  const cross = horizontal ? 'height' : 'width';
  const initial = resizer.getSizes();
  const reduceMotion =
    doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const wrapper = doc.createElement('div');
  const box = doc.createElement('div');
  box.style.cssText = `position:relative;display:flex;flex-direction:${
    horizontal ? 'row' : 'column'
  };${main}:${initial.before + initial.after + HANDLE}px;${cross}:${
    options.thickness
  }px;max-width:100%;user-select:none;border:1px solid currentColor;overflow:hidden`;

  const makePane = (id: string): { outer: HTMLElement; inner: HTMLElement } => {
    const outer = doc.createElement('div');
    outer.style.cssText = 'flex:none;overflow:hidden;box-sizing:border-box';
    outer.setAttribute('role', 'group');
    outer.setAttribute('aria-label', id);
    const inner = doc.createElement('div');
    inner.style.cssText = 'padding:0.25rem;white-space:nowrap';
    outer.append(inner);
    return { outer, inner };
  };
  const before = makePane(options.before.id);
  const after = makePane(options.after.id);

  const splitter = doc.createElement('div');
  splitter.setAttribute('role', 'separator');
  splitter.setAttribute('aria-orientation', horizontal ? 'vertical' : 'horizontal');
  splitter.setAttribute(
    'aria-label',
    `Resize ${options.before.id} and ${options.after.id}`,
  );
  splitter.tabIndex = 0;
  splitter.style.cssText = `flex:none;${main}:${HANDLE}px;background:currentColor;opacity:0.4;cursor:${
    horizontal ? 'col-resize' : 'row-resize'
  };touch-action:none`;

  // Layering: panes < shield (covers iframes/canvas while dragging) < ghost < indicator.
  const shield = doc.createElement('div');
  shield.style.cssText = 'position:absolute;inset:0;z-index:1;display:none';
  const ghost = doc.createElement('div');
  ghost.dataset.ghost = 'true';
  ghost.style.cssText = `position:absolute;z-index:2;pointer-events:none;display:none;background:var(--war-splitter-ghost-color, rgba(0,102,204,0.55));${
    horizontal ? 'top:0;bottom:0;width:2px' : 'left:0;right:0;height:2px'
  }`;
  const indicator = doc.createElement('div');
  indicator.style.cssText =
    'position:absolute;z-index:3;inset-block-start:0.25rem;inset-inline-end:0.25rem;display:none;padding:0.125rem 0.5rem;background:Canvas;color:CanvasText;border:1px solid currentColor';

  box.append(before.outer, splitter, after.outer, shield, ghost, indicator);

  const status = doc.createElement('div');
  status.setAttribute('role', 'status');
  wrapper.append(box, status);

  const counters = { resize: 0, preview: 0, end: 0, collapse: 0, expand: 0 };
  let lastEvent = 'none';
  let lastBefore = initial.before;
  const target = options.collapseTarget ?? 'before';
  const targetPane = options[target];

  const layout = (): void => {
    const sizes = resizer.getSizes();
    const animated = options.animate === true && !reduceMotion && !resizer.isDragging();
    const transition = animated ? `${main} 150ms` : 'none';
    before.outer.style.transition = transition;
    after.outer.style.transition = transition;
    before.outer.style[main] = `${sizes.before}px`;
    after.outer.style[main] = `${sizes.after}px`;
    before.inner.textContent = `${options.before.id}: ${Math.round(sizes.before)}px`;
    after.inner.textContent = `${options.after.id}: ${Math.round(sizes.after)}px`;
    if (sizes.before !== lastBefore) {
      lastBefore = sizes.before;
      options.onReflow?.();
    }
    splitter.setAttribute('aria-valuenow', String(Math.round(sizes.before)));
    splitter.setAttribute('aria-valuemin', '0');
    splitter.setAttribute('aria-valuemax', String(Math.round(sizes.before + sizes.after)));
    if (targetPane.collapsible) {
      splitter.setAttribute('aria-expanded', String(!resizer.isCollapsed(targetPane.id)));
    }
    splitter.dataset.dragging = String(resizer.isDragging());
    shield.style.display = resizer.isDragging() ? 'block' : 'none';

    const ghostPosition = resizer.getGhostPosition();
    if (ghostPosition === null) {
      ghost.style.display = 'none';
    } else {
      ghost.style.display = 'block';
      ghost.style[horizontal ? 'left' : 'top'] = `${ghostPosition + HANDLE / 2 - 1}px`;
    }

    const preview = resizer.getCollapsePreview();
    if (preview !== null && options.showCollapsePreview !== false) {
      indicator.style.display = 'block';
      indicator.textContent = `Release to collapse ${preview}`;
    } else {
      indicator.style.display = 'none';
    }
    status.textContent = `resize ${counters.resize} (preview ${counters.preview}), resizeEnd ${counters.end}, collapse ${counters.collapse}, expand ${counters.expand}. Last: ${lastEvent}`;
  };

  resizer.on('resize', (event) => {
    counters.resize += 1;
    if (event.isPreview) counters.preview += 1;
    layout();
  });
  resizer.on('resizeEnd', (event) => {
    counters.end += 1;
    if (event.canceled) lastEvent = 'resizeEnd (canceled)';
    layout();
  });
  resizer.on('collapse', (event) => {
    counters.collapse += 1;
    lastEvent = `collapse ${event.paneId}: ${Math.round(event.sizeBefore)}px to ${Math.round(event.sizeAfter)}px`;
    const el = event.paneId === options.before.id ? before.outer : after.outer;
    // A collapsed pane that held focus hands focus to the splitter.
    if (el.contains(doc.activeElement)) splitter.focus();
    layout();
  });
  resizer.on('expand', (event) => {
    counters.expand += 1;
    lastEvent = `expand ${event.paneId}: ${Math.round(event.sizeBefore)}px to ${Math.round(event.sizeAfter)}px`;
    layout();
  });

  let startPointer = 0;
  let startBefore = 0;
  const coord = (e: PointerEvent): number => (horizontal ? e.clientX : e.clientY);

  splitter.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || resizer.isDragging()) return;
    splitter.setPointerCapture(e.pointerId);
    splitter.focus();
    startPointer = coord(e);
    startBefore = resizer.getSizes().before;
    resizer.startDrag();
    layout();
  });
  splitter.addEventListener('pointermove', (e) => {
    if (resizer.isDragging()) resizer.dragTo(startBefore + coord(e) - startPointer);
  });
  splitter.addEventListener('pointerup', (e) => {
    if (splitter.hasPointerCapture(e.pointerId)) splitter.releasePointerCapture(e.pointerId);
    if (resizer.isDragging()) resizer.endDrag();
  });
  splitter.addEventListener('pointercancel', () => {
    resizer.cancelDrag();
  });
  splitter.addEventListener('dblclick', () => {
    resizer.handleDoubleClick();
  });
  splitter.addEventListener('keydown', (e) => {
    if (resizer.handleKeyDown(e.key)) {
      e.preventDefault();
      return;
    }
    const step = e.shiftKey ? 50 : 10;
    const deltas: Record<string, number> = horizontal
      ? { ArrowLeft: -step, ArrowRight: step }
      : { ArrowUp: -step, ArrowDown: step };
    const delta = deltas[e.key];
    if (delta !== undefined) {
      e.preventDefault();
      resizer.resizeBy(delta);
    }
  });

  layout();
  return { element: wrapper, splitter, resizer };
}