/**
 * GRID-A07-F22: cell and header tooltips that are hoverable, dismissable with
 * Escape and persistent (WCAG 1.4.13), one at a time and kept in the viewport.
 */

export interface TooltipRequest {
  readonly content: string | Node;
  /** Show only when the target's text is cut off. */
  readonly overflowOnly?: boolean;
}

export interface TooltipsOptions {
  /** Return the tooltip for an element under the pointer or focus. */
  readonly resolve: (target: HTMLElement) => TooltipRequest | undefined;
  /** CSS selector of elements that can have a tooltip. */
  readonly selector: string;
  readonly delay?: number;
  readonly placement?: 'top' | 'bottom';
}

let count = 0;

const truncated = (element: HTMLElement) =>
  [element, ...element.querySelectorAll<HTMLElement>('*')].some(
    (node) => node.scrollWidth > node.clientWidth && node.clientWidth > 0,
  );

export function attachTooltips(root: HTMLElement, options: TooltipsOptions) {
  const doc = root.ownerDocument;
  const win = doc.defaultView ?? window;
  const tip = doc.createElement('div');
  tip.id = `war-grid-tip-${++count}`;
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  Object.assign(tip.style, {
    position: 'fixed',
    zIndex: '1000',
    maxWidth: '280px',
    padding: '6px 10px',
    borderRadius: '6px',
    fontSize: '13px',
    background: 'var(--war-color-on-surface, CanvasText)',
    color: 'var(--war-color-surface, Canvas)',
  });
  doc.body.append(tip);
  let owner: HTMLElement | undefined;
  let timer = 0;
  let hideTimer = 0;

  const hide = () => {
    win.clearTimeout(timer);
    win.clearTimeout(hideTimer);
    tip.hidden = true;
    owner?.removeAttribute('aria-describedby');
    owner = undefined;
  };

  const show = (target: HTMLElement) => {
    const request = options.resolve(target);
    if (!request || (request.overflowOnly && !truncated(target))) return;
    hide();
    owner = target;
    // replaceChildren with a string inserts text, never markup.
    tip.replaceChildren(request.content);
    tip.hidden = false;
    target.setAttribute('aria-describedby', tip.id);
    const box = target.getBoundingClientRect();
    const own = tip.getBoundingClientRect();
    let top =
      (options.placement ?? 'top') === 'top'
        ? box.top - own.height - 4
        : box.bottom + 4;
    if (top < 4) top = box.bottom + 4;
    else if (top + own.height > win.innerHeight - 4)
      top = box.top - own.height - 4;
    tip.style.top = `${top}px`;
    tip.style.left = `${Math.max(4, Math.min(box.left, win.innerWidth - own.width - 4))}px`;
  };

  const find = (node: EventTarget | null) =>
    node instanceof win.Element
      ? (node.closest<HTMLElement>(options.selector) ?? undefined)
      : undefined;

  const schedule = (target: HTMLElement, delay: number) => {
    win.clearTimeout(timer);
    win.clearTimeout(hideTimer);
    if (target === owner) return;
    timer = win.setTimeout(() => show(target), delay);
  };
  const leave = () => {
    win.clearTimeout(timer);
    win.clearTimeout(hideTimer);
    // A grace period lets the pointer travel onto the tooltip itself.
    hideTimer = win.setTimeout(hide, 150);
  };
  const over = (event: Event) => {
    const target = find(event.target);
    if (target) schedule(target, options.delay ?? 400);
  };
  const out = (event: Event) => {
    const to = (event as MouseEvent).relatedTarget as Node | null;
    const from = find(event.target);
    if (!from || (to && (from.contains(to) || tip.contains(to)))) return;
    leave();
  };
  const focusIn = (event: Event) => {
    const target = find(event.target);
    if (target) schedule(target, 0);
  };
  const key = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || tip.hidden) return;
    event.stopPropagation();
    hide();
  };
  tip.addEventListener('mouseenter', () => win.clearTimeout(hideTimer));
  tip.addEventListener('mouseleave', leave);
  root.addEventListener('mouseover', over);
  root.addEventListener('mouseout', out);
  root.addEventListener('focusin', focusIn);
  root.addEventListener('focusout', leave);
  doc.addEventListener('keydown', key, true);
  return {
    element: tip,
    hide,
    destroy() {
      hide();
      tip.remove();
      root.removeEventListener('mouseover', over);
      root.removeEventListener('mouseout', out);
      root.removeEventListener('focusin', focusIn);
      root.removeEventListener('focusout', leave);
      doc.removeEventListener('keydown', key, true);
    },
  };
}
