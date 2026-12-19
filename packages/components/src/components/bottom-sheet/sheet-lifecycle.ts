import { stacks } from './sheet-stacks.js';
import type { PropertyValues } from 'lit';
import type { WarBottomSheetState, WarBottomSheetLifecycleDetail } from './sheet-types.js';
import { lockPage } from './sheet-constants.js';
import type { BottomSheetHost } from './sheet-host.js';

/** Executes listen for WarBottomSheet. */
export function listen(host: BottomSheetHost, target: EventTarget, type: string, listener: (event: never) => void, capture = false, bag: Set<() => void> | null = null,): void {
  const handler = listener as EventListener;
  target.addEventListener(type, handler, capture);
  (bag ?? host.disposables).add(() =>
    target.removeEventListener(type, handler, capture),
  );
}

/** Executes willUpdate for WarBottomSheet. */
export function willUpdate(host: BottomSheetHost, changed: PropertyValues): void {
  if (changed.has('minHeight') || changed.has('maxHeight'))
    if (host.maxHeight && host.minHeight > host.maxHeight)
      host.applyFail('min-height is larger than max-height.');
  if (changed.has('theme')) host.syncTheme();
}

/** Executes firstUpdated for WarBottomSheet. */
export function firstUpdated(host: BottomSheetHost): void {
  host.isMounted = true;
  if (!host.lazyMount && !host.unmountOnClose) host.applyContent();
  host.syncPanels();
  if (host.defaultOpen || host.open)
    void host.handleValue(true, 'initial', 'prop');
}

const GEOMETRY_PROPS = [
    'snapPoints',
    'profiles',
    'minHeight',
    'maxHeight',
    'topClearance',
    'bottomOffset',
    'keyboardInset',
    'takeover',
    'preset',
    'footerMode',
    'actions',
    'error',
    'pending',
    'description',
    'heading',
    'showHandle',
    'density',
  ];

/** Executes updated for WarBottomSheet. */
export function updated(host: BottomSheetHost, changed: PropertyValues): void {
  if (
    changed.has('open') &&
    changed.get('open') !== undefined &&
    host.open !== host.isTarget
  ) {
    // An answer to our own request already ran the before event.
    if (host.asked?.next === host.open)
      void host.applyValue(host.asked.next, host.asked.reason, 'prop');
    else void host.handleValue(host.open, 'programmatic', 'prop');
  }
  if (changed.has('expiresAt')) host.applyArm();
  if (changed.has('panel')) host.syncPanels();
  if (host.isTarget && GEOMETRY_PROPS.some((name) => changed.has(name)))
    host.applyLayout();
  if (
    host.isTarget &&
    changed.has('snapPoint') &&
    changed.get('snapPoint') !== undefined
  ) {
    const detent = host.resolved.find((entry) => entry.id === host.snapPoint);
    if (detent && !detent.disabled && detent.height !== host.lastHeight)
      host.applySettle(detent);
  }
  if (changed.has('locale') && host.locale) {
    host.lang = host.locale;
    host.dir = /^(ar|he|fa|ur)\b/.test(host.locale) ? 'rtl' : 'ltr';
  }
  host.syncDialog();
  host.syncStyles();
  host.syncHooks();
}

/** Executes syncStyles for WarBottomSheet. */
export function syncStyles(host: BottomSheetHost): void {
  const set = (element: HTMLElement | null, name: string, value: string) => {
    if (!element) return;
    if (value) element.style.setProperty(name, value);
    else element.style.removeProperty(name);
  };
  const panel = host.surface;
  set(panel, '--war-sheet-max-width', host.desktopMaxWidth);
  set(panel, '--war-sheet-min-width', host.minWidth);
  set(panel, '--war-sheet-split', host.split ? `${host.splitRatio}fr` : '');
  const stack = stacks.get(host.ownerDocument) ?? [];
  const child = stack.includes(host)
    ? stack[stack.indexOf(host) + 1]
    : undefined;
  set(
    panel,
    '--war-sheet-displace',
    child?.displaceParent ? `${Math.min(child.displaceParent, 64)}px` : '',
  );
  const body = host.body;
  set(body, 'overflow-anchor', host.preserveAnchor ? 'none' : '');
  set(
    host.renderRoot.querySelector<HTMLElement>('.edge'),
    'height',
    `${host.edgeSize}px`,
  );
}

/** Executes setPhase for WarBottomSheet. */
export function setPhase(host: BottomSheetHost, phase: WarBottomSheetState): void {
  host.phase = phase;
  host.syncHooks();
  host.requestUpdate();
}

/** Executes syncHooks for WarBottomSheet. */
export function syncHooks(host: BottomSheetHost): void {
  host.dataset.warOpen = String(host.isTarget);
  host.dataset.warState = host.phase;
  host.dataset.warDetent = host.isTarget ? host.snapPoint : '';
  host.dataset.warModal = String(host.modal);
}

/** Executes engage for WarBottomSheet. */
export function engage(host: BottomSheetHost): void {
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  const bag = new Set<() => void>();
  const stack = stacks.get(doc) ?? [];
  stacks.set(doc, stack);
  if (!stack.includes(host)) stack.push(host);
  bag.add(() => {
    const index = stack.indexOf(host);
    if (index >= 0) stack.splice(index, 1);
    for (const sheet of stack) sheet.requestUpdate();
  });
  for (const sheet of stack) sheet.requestUpdate();
  if (host.modal && host.lockBodyScroll && !host.contained)
    host.releaseLock = lockPage(doc);
  if (view) {
    host.applyListen(view, 'resize', () => host.applyLayout(), false, bag);
    if (view.visualViewport)
      host.applyListen(
        view.visualViewport,
        'resize',
        () => host.applyLayout(),
        false,
        bag,
      );
    const root = host.parentElement;
    if (host.contained && root && view.ResizeObserver) {
      const observer = new view.ResizeObserver(() => host.applyLayout());
      observer.observe(root);
      bag.add(() => observer.disconnect());
    }
    host.applyListen(view, 'popstate', host.handlePopState, false, bag);
    if (host.historyDismiss) host.applyEntry();
  }
  host.sessionCleanups = [...bag];
}

/** Executes disengage for WarBottomSheet. */
export function disengage(host: BottomSheetHost): void {
  for (const cleanup of host.sessionCleanups.splice(0)) cleanup();
  host.releaseLock?.();
  host.releaseLock = null;
  clearTimeout(host.expiry);
  host.applyRelease();
  if (host.isHistoryEntry) {
    host.isHistoryEntry = false;
    const state = host.ownerDocument.defaultView?.history.state as {
      warSheet?: number;
    } | null;
    if (state?.warSheet === host.session)
      host.ownerDocument.defaultView?.history.back();
  }
}

/** Executes pushEntry for WarBottomSheet. */
export function pushEntry(host: BottomSheetHost): void {
  const history = host.ownerDocument.defaultView?.history;
  if (!history) return;
  history.pushState(
    { ...(history.state as object | null), warSheet: host.session },
    '',
  );
  host.isHistoryEntry = true;
}

/** Handles onPopState callback for WarBottomSheet. */
export function onPopState(host: BottomSheetHost): void {
  const view = host.ownerDocument.defaultView;
  if (!host.isHistoryEntry || !view || !host.isTarget) return;
  const state = view.history.state as { warSheet?: number } | null;
  if (state?.warSheet === host.session) return;
  host.isHistoryEntry = false;
  void host.handleValue(false, 'history', 'user').then((outcome) => {
    if (host.isTarget && !outcome.completed && !host.isHistoryEntry)
      host.applyEntry();
  });
}

/** Executes arm for WarBottomSheet. */
export function arm(host: BottomSheetHost): void {
  clearTimeout(host.expiry);
  if (!host.expiresAt || !host.isTarget || host.isExpired) return;
  host.expiry = setTimeout(
    () => {
      host.isExpired = true;
      host.requestUpdate();
      host.emit<WarBottomSheetLifecycleDetail>('expire', {
        reason: 'expired',
      });
    },
    Math.max(0, host.expiresAt - Date.now()),
  );
}

/** Executes mountContent for WarBottomSheet. */
export function mountContent(host: BottomSheetHost): void {
  const template =
    host.querySelector<HTMLTemplateElement>(':scope > template');
  if (!template || host.content.length > 0) return;
  const fragment = host.ownerDocument.importNode(template.content, true);
  host.content = [...fragment.childNodes];
  host.append(fragment);
  host.syncPanels();
}

/** Executes destroyContent for WarBottomSheet. */
export function destroyContent(host: BottomSheetHost): void {
  for (const node of host.content.splice(0))
    node.parentNode?.removeChild(node);
}
