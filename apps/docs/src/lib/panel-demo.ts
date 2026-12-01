/**
 * Panel header actions, body and footer helpers (DASH-A02-F07, F08, F09).
 *
 * The pure functions at the top have no DOM dependency and are unit tested.
 * `renderPanel` builds a plain-DOM panel for the live docs examples.
 */

/* ---------- F07: header action buttons ---------- */

export interface PanelAction {
  id: string;
  label?: string;
  icon?: string;
  disabled?: boolean;
  hidden?: boolean;
}

export interface PanelActionEvent {
  panelId: string;
  actionId: string;
  originalEvent: Event;
}

export interface ResolvedActions {
  /** Actions rendered as header buttons. */
  inline: PanelAction[];
  /** Actions rendered inside the "more" menu. */
  overflow: PanelAction[];
  warnings: string[];
  errors: string[];
}

/** Accessible name: the label, or the icon as a fallback. */
export function actionName(action: PanelAction): string {
  return (action.label ?? '').trim() || (action.icon ?? '').trim();
}

/**
 * Removes duplicate ids (first wins) and hidden actions, then splits the
 * visible actions at `overflowAfter`. An undefined or NaN `overflowAfter`
 * means no overflow; a negative value is treated as 0.
 */
export function resolveActions(
  actions: readonly PanelAction[],
  overflowAfter?: number,
): ResolvedActions {
  const warnings: string[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  const visible: PanelAction[] = [];
  for (const action of actions) {
    if (seen.has(action.id)) {
      warnings.push(`Duplicate panel action id "${action.id}" ignored.`);
      continue;
    }
    seen.add(action.id);
    if (!(action.label ?? '').trim())
      errors.push(`Panel action "${action.id}" has no label.`);
    if (!action.hidden) visible.push(action);
  }
  const limit =
    overflowAfter === undefined || Number.isNaN(overflowAfter)
      ? visible.length
      : Math.max(0, Math.floor(overflowAfter));
  return {
    inline: visible.slice(0, limit),
    overflow: visible.slice(limit),
    warnings,
    errors,
  };
}

/**
 * Returns the panelAction payload, or undefined when the action is unknown,
 * hidden or disabled (these emit no event). The first action with an id wins.
 */
export function activateAction(
  panelId: string,
  actions: readonly PanelAction[],
  actionId: string,
  originalEvent: Event,
): PanelActionEvent | undefined {
  const action = actions.find((a) => a.id === actionId);
  if (!action || action.hidden || action.disabled) return undefined;
  return { panelId, actionId, originalEvent };
}

export type MenuKeyResult = { type: 'focus'; index: number } | { type: 'close' };

/** Menu-button pattern keys for an open menu with `count` items. */
export function menuKey(
  key: string,
  current: number,
  count: number,
): MenuKeyResult | undefined {
  if (key === 'Escape') return { type: 'close' };
  if (count < 1) return undefined;
  switch (key) {
    case 'ArrowDown':
      return { type: 'focus', index: (current + 1) % count };
    case 'ArrowUp':
      return { type: 'focus', index: (current - 1 + count) % count };
    case 'Home':
      return { type: 'focus', index: 0 };
    case 'End':
      return { type: 'focus', index: count - 1 };
    default:
      return undefined;
  }
}

/* ---------- F08: body overflow and padding ---------- */

export const bodyOverflowModes = ['auto', 'scroll', 'hidden'] as const;
export type BodyOverflow = (typeof bodyOverflowModes)[number];

export const bodyPaddings = ['none', 'sm', 'md', 'lg'] as const;
export type BodyPadding = (typeof bodyPaddings)[number];

export const bodyPaddingScale: Record<BodyPadding, string> = {
  none: '0',
  sm: 'var(--war-space-sm)',
  md: 'var(--war-space-md)',
  lg: 'var(--war-space-lg)',
};

export function bodyStyle(mode: BodyOverflow, padding: BodyPadding): string {
  return `overflow:${mode};padding:${bodyPaddingScale[padding]};`;
}

/**
 * A body is keyboard-focusable only when it can scroll, actually overflows
 * and has no focusable children of its own.
 */
export function isBodyFocusable(
  mode: BodyOverflow,
  overflows: boolean,
  hasFocusableChildren: boolean,
): boolean {
  return mode !== 'hidden' && overflows && !hasFocusableChildren;
}

/** Height left for the body between header and footer; never negative. */
export function bodyHeight(
  panelHeight: number,
  headerHeight: number,
  footerHeight: number,
): number {
  return Math.max(0, panelHeight - headerHeight - footerHeight);
}

/* ---------- F09: footer ---------- */

export const footerAlignments = [
  'start',
  'center',
  'end',
  'space-between',
] as const;
export type FooterAlign = (typeof footerAlignments)[number];

export type FooterContent = { kind: 'slot' } | { kind: 'text'; text: string };

/**
 * Decides what the footer renders. A footer slot wins over footerText; an
 * empty or whitespace-only footerText is absent; undefined means no footer
 * element at all.
 */
export function resolveFooter(options: {
  showFooter?: boolean;
  footerText?: string;
  hasFooterSlot?: boolean;
}): FooterContent | undefined {
  if (options.showFooter === false) return undefined;
  if (options.hasFooterSlot) return { kind: 'slot' };
  const text = options.footerText ?? '';
  return text.trim() ? { kind: 'text', text } : undefined;
}

export function footerJustify(align: FooterAlign): string {
  switch (align) {
    case 'start':
      return 'flex-start';
    case 'end':
      return 'flex-end';
    default:
      return align;
  }
}

/* ---------- plain-DOM panel for the docs examples ---------- */

export interface PanelRenderOptions {
  id: string;
  title: string;
  /** CSS block size of the panel. Default 12rem. */
  height?: string;
  actions?: readonly PanelAction[];
  overflowAfter?: number;
  onAction?: (event: PanelActionEvent) => void;
  body?: Node;
  bodyOverflow?: BodyOverflow;
  bodyPadding?: BodyPadding;
  bodyClass?: string;
  showFooter?: boolean;
  footerText?: string;
  footerSlot?: Node;
  footerAlign?: FooterAlign;
}

const focusableSelector =
  'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

function actionButton(
  doc: Document,
  options: PanelRenderOptions,
  action: PanelAction,
  inMenu: boolean,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  const name = actionName(action);
  if (inMenu) {
    button.setAttribute('role', 'menuitem');
    button.tabIndex = -1;
    button.textContent = name;
    button.style.cssText =
      'display:block;inline-size:100%;text-align:start;white-space:nowrap;';
  } else {
    button.setAttribute('aria-label', name);
    button.title = name;
    if (action.icon) {
      const icon = doc.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = action.icon;
      button.append(icon);
    } else button.textContent = name;
  }
  if (action.disabled) button.setAttribute('aria-disabled', 'true');
  button.addEventListener('click', (event) => {
    const emitted = activateAction(
      options.id,
      options.actions ?? [],
      action.id,
      event,
    );
    if (!emitted) {
      event.preventDefault();
      return;
    }
    options.onAction?.(emitted);
  });
  return button;
}

function actionArea(
  doc: Document,
  options: PanelRenderOptions,
  resolved: ResolvedActions,
): HTMLElement | undefined {
  if (resolved.inline.length === 0 && resolved.overflow.length === 0)
    return undefined;
  const area = doc.createElement('div');
  area.style.cssText =
    'display:flex;align-items:center;gap:var(--war-space-xs);position:relative;';
  for (const action of resolved.inline)
    area.append(actionButton(doc, options, action, false));
  if (resolved.overflow.length === 0) return area;

  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.setAttribute('aria-haspopup', 'menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'More actions');
  toggle.title = 'More actions';
  const dots = doc.createElement('span');
  dots.setAttribute('aria-hidden', 'true');
  dots.textContent = '\u22EF';
  toggle.append(dots);
  const menu = doc.createElement('div');
  menu.id = `${options.id}-menu`;
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'More actions');
  menu.hidden = true;
  menu.style.cssText =
    'position:absolute;inset-inline-end:0;inset-block-start:100%;z-index:1;min-inline-size:10rem;background:var(--war-color-surface);border:var(--war-border-width) solid var(--war-color-border);border-radius:var(--war-radius-sm);';
  toggle.setAttribute('aria-controls', menu.id);
  const items = resolved.overflow.map((action) => {
    const item = actionButton(doc, options, action, true);
    item.addEventListener('click', () => {
      if (action.disabled) return;
      setOpen(false);
      toggle.focus();
    });
    return item;
  });
  menu.append(...items);

  function setOpen(open: boolean, focus: 'first' | 'last' = 'first'): void {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) items[focus === 'last' ? items.length - 1 : 0]?.focus();
  }
  toggle.addEventListener('click', () => setOpen(menu.hidden));
  toggle.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true, event.key === 'ArrowUp' ? 'last' : 'first');
    } else if (event.key === 'Escape' && !menu.hidden) setOpen(false);
  });
  menu.addEventListener('keydown', (event) => {
    const result = menuKey(
      event.key,
      items.findIndex((item) => item === event.target),
      items.length,
    );
    if (!result) return;
    event.preventDefault();
    if (result.type === 'focus') items[result.index]?.focus();
    else {
      setOpen(false);
      toggle.focus();
    }
  });
  // Keep focus inside the menu while a pointer press selects an item.
  menu.addEventListener('mousedown', (event) => event.preventDefault());
  area.addEventListener('focusout', (event) => {
    const next = event.relatedTarget;
    if (!menu.hidden && !(next instanceof Node && area.contains(next)))
      setOpen(false);
  });
  area.append(toggle, menu);
  return area;
}

export function renderPanel(
  doc: Document,
  options: PanelRenderOptions,
): HTMLElement {
  const resolved = resolveActions(options.actions ?? [], options.overflowAfter);
  for (const message of resolved.errors) console.error(message);
  for (const message of resolved.warnings) console.warn(message);

  const panel = doc.createElement('div');
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-labelledby', `${options.id}-title`);
  panel.style.cssText = `display:flex;flex-direction:column;block-size:${options.height ?? '12rem'};inline-size:100%;max-inline-size:24rem;border:var(--war-border-width) solid var(--war-color-border);border-radius:var(--war-radius-md);background:var(--war-color-surface);`;

  const header = doc.createElement('div');
  header.style.cssText =
    'flex:none;display:flex;align-items:center;justify-content:space-between;gap:var(--war-space-sm);padding:var(--war-space-sm) var(--war-space-md);border-block-end:var(--war-border-width) solid var(--war-color-border);';
  const title = doc.createElement('h3');
  title.id = `${options.id}-title`;
  title.textContent = options.title;
  title.style.cssText = 'margin:0;font-size:var(--war-font-size-lg);';
  header.append(title);
  const area = actionArea(doc, options, resolved);
  if (area) header.append(area);

  const mode = options.bodyOverflow ?? 'auto';
  const body = doc.createElement('div');
  body.dataset.part = 'body';
  if (options.bodyClass) body.className = options.bodyClass;
  body.style.cssText = `flex:1 1 auto;min-block-size:0;overscroll-behavior:contain;${bodyStyle(mode, options.bodyPadding ?? 'md')}`;
  if (options.body) body.append(options.body);
  const syncFocusability = (): void => {
    const focusable = isBodyFocusable(
      mode,
      body.scrollHeight > body.clientHeight,
      body.querySelector(focusableSelector) !== null,
    );
    if (focusable) {
      body.tabIndex = 0;
      body.setAttribute('role', 'region');
      body.setAttribute('aria-label', `${options.title} content`);
    } else {
      body.removeAttribute('tabindex');
      body.removeAttribute('role');
      body.removeAttribute('aria-label');
    }
  };
  const view = doc.defaultView;
  if (view && 'ResizeObserver' in view)
    new view.ResizeObserver(syncFocusability).observe(body);
  else view?.requestAnimationFrame(syncFocusability);

  panel.append(header, body);

  const footerContent = resolveFooter({
    showFooter: options.showFooter,
    footerText: options.footerText,
    hasFooterSlot: options.footerSlot !== undefined,
  });
  if (footerContent) {
    const footer = doc.createElement('div');
    footer.dataset.part = 'footer';
    footer.style.cssText = `flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:var(--war-space-sm);justify-content:${footerJustify(options.footerAlign ?? 'start')};padding:var(--war-space-sm) var(--war-space-md);border-block-start:var(--war-border-width) solid var(--war-color-border);`;
    if (footerContent.kind === 'slot' && options.footerSlot)
      footer.append(options.footerSlot);
    else if (footerContent.kind === 'text')
      footer.textContent = footerContent.text;
    panel.append(footer);
  }
  return panel;
}