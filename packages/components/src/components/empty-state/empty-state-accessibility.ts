import {
  a11yControl,
  normalize,
  readableText,
  text,
} from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Computes changeSummary for WarEmptyState. */
export function changeSummary(host: EmptyStateHost): string {
  return host.summary || host.message('noChanges');
}

/** Executes describeChanges for WarEmptyState. */
export function describeChanges(host: EmptyStateHost): string {
  return host.changeSummary;
}

/** Executes describe for WarEmptyState. @exception default-path */
export function describe(host: EmptyStateHost): string {
  if (!host.snapshot) return '';
  const { title, message, illustration, actions } = host.snapshot;
  return [
    title,
    message,
    illustration &&
      host.message('illustrationSummary', { message: illustration }),
    actions && host.message('actionsSummary', { message: actions }),
  ]
    .filter(Boolean)
    .join(' ');
}

/** Executes announce for WarEmptyState. */
export function announce(host: EmptyStateHost, message: string): void {
  if (
    host.announceLevel === 'off' ||
    !host.isConnected ||
    !text(message).trim()
  )
    return;
  clearTimeout(host.announcementTimer);
  host.announcementTimer = setTimeout(() => {
    if (host.announceLevel === 'off' || !host.isConnected) return;
    const region = host.renderRoot.querySelector('#announcement');
    if (region && host.committedAnnouncement !== message) {
      region.textContent = message;
      host.committedAnnouncement = message;
      host.emit('announce', { message });
    }
  }, 120);
}

/** Creates a reader of the text referenced by an ARIA id-list attribute, observing the referenced elements. @exception default-path */
function createReferenceReader(
  host: EmptyStateHost,
  root: Document | ShadowRoot,
) {
  return (attribute: string): string => {
    const ids = (host.getAttribute(attribute) ?? '')
      .split(/\s+/)
      .filter(Boolean);
    return normalize(
      ids
        .map((id) => {
          const element = root.getElementById(id);
          if (!element || element === host) return '';
          host.referenceObserver?.observe(element, {
            attributes: true,
            childList: true,
            characterData: true,
            subtree: true,
          });
          return readableText(element, true);
        })
        .join(' '),
    );
  };
}

/** Reads the visible message copy of the view. @exception default-path */
function getCopy(section: Element | null): string {
  const message = section?.querySelector('.message');
  return normalize(
    [
      ...[...(message?.children ?? [])].filter(
        (node) => node.getAttribute('name') !== 'title',
      ),
      ...[
        ...(section?.querySelectorAll(
          'details > p, .restriction, .guidance li',
        ) ?? []),
      ],
      ...[
        ...(section?.querySelectorAll(
          '.filled, slot[name=tooltip], [role=tooltip]',
        ) ?? []),
      ],
    ]
      .map((node) =>
        readableText(node, node.getAttribute('role') === 'tooltip'),
      )
      .join(' '),
  );
}

/** Lists the visible interactive controls of the view, including slotted actions. @exception default-path */
function getControls(section: Element | null): Element[] {
  const actionSlot =
    section?.querySelector<HTMLSlotElement>('slot[name=actions]');
  return [
    ...[...(section?.querySelectorAll(a11yControl) ?? [])].filter(
      (node) =>
        !actionSlot?.assignedElements().length || !actionSlot.contains(node),
    ),
    ...(actionSlot?.assignedElements() ?? []).flatMap((node) =>
      [node, ...node.querySelectorAll(a11yControl)].filter((item) =>
        item.matches(a11yControl),
      ),
    ),
  ].filter(
    (node) => node !== section && !node.closest('[hidden], [aria-hidden=true]'),
  );
}

/** Builds the accessibility snapshot (title, message, illustration, actions) of the view. @exception default-path */
function getSnapshot(host: EmptyStateHost, section: Element | null) {
  const title = normalize(
    readableText(
      section?.querySelector('slot[name=title]') ??
        section?.querySelector('.message') ??
        host.ownerDocument.createTextNode(''),
      false,
    ),
  );
  const art = section?.querySelector('slot[name=image]');
  return {
    title,
    message: getCopy(section),
    illustration: art ? normalize(readableText(art)) : '',
    actions: getControls(section)
      .map((node) => {
        const label = node.matches('input[type=file]')
          ? host.message('importFiles')
          : normalize(readableText(node));
        return node.matches(':disabled, [aria-disabled=true]')
          ? host.message('unavailable', { message: label })
          : label;
      })
      .filter(Boolean)
      .join(', '),
  };
}

/** Announces what changed between two snapshots and stores the summary. @exception default-path */
function emitChanges(
  host: EmptyStateHost,
  previous: NonNullable<EmptyStateHost['snapshot']>,
  next: NonNullable<EmptyStateHost['snapshot']>,
): void {
  const changes = [
    previous.title !== next.title
      ? next.title
        ? host.message('changed', { message: next.title })
        : host.message('messageRemoved')
      : '',
    previous.message !== next.message ? host.message('bodyChanged') : '',
    previous.illustration !== next.illustration
      ? host.message('illustrationChanged')
      : '',
    previous.actions !== next.actions ? host.message('actionsChanged') : '',
  ].filter(Boolean);
  if (!changes.length) return;
  host.summary = changes.join(' ');
  host.announce(host.announceLevel === 'detailed' ? host.summary : changes[0]!);
}

/** Handles syncAccessibility callback for WarEmptyState. @exception default-path */
export function syncAccessibility(host: EmptyStateHost): void {
  const section = host.renderRoot.querySelector('section');
  const alternative = host.renderRoot.querySelector('#text-alternative');
  host.referenceObserver?.disconnect();
  const referenceText = createReferenceReader(
    host,
    host.getRootNode() as Document | ShadowRoot,
  );
  const next = getSnapshot(host, section);
  const previous = host.snapshot;
  host.snapshot = next;
  if (previous) emitChanges(host, previous, next);
  if (!section || !alternative) return;
  const name =
    referenceText('aria-labelledby') ||
    host.getAttribute('aria-label')?.trim() ||
    next.title;
  if (!name && !host.filled && !host.missingNameReported) {
    host.missingNameReported = true;
    if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV)
      console.warn(
        'war-empty-state requires a title, aria-label or aria-labelledby.',
      );
  }
  section.setAttribute('aria-label', name || host.message('emptyView'));
  const description = [host.describe(), referenceText('aria-describedby')]
    .filter(Boolean)
    .join(' ');
  if (alternative.textContent !== description)
    alternative.textContent = description;
}

/** Handles captureFocus callback for WarEmptyState. */
export function captureFocus(host: EmptyStateHost, event: FocusEvent): void {
  const target = event.composedPath()[0];
  host.focusedControl = target instanceof Element ? target : null;
  if (
    event.relatedTarget instanceof HTMLElement &&
    !host.contains(event.relatedTarget)
  )
    host.outsideFocus = event.relatedTarget;
}

/** Handles releaseFocus callback for WarEmptyState. */
export function releaseFocus(host: EmptyStateHost, event: FocusEvent): void {
  if (
    event.relatedTarget &&
    event.relatedTarget !== host &&
    !host.contains(event.relatedTarget as Node)
  )
    host.focusedControl = null;
}

/** Handles handleKey callback for WarEmptyState. */
export function handleKey(host: EmptyStateHost, event: KeyboardEvent): void {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.key !== 'Escape' ||
    !host.tooltipOpen
  )
    return;
  event.preventDefault();
  host.tooltipOpen = false;
}

/** Handles onFocusIn callback for WarEmptyState. */
export function onFocusIn(host: EmptyStateHost): void {
  host.hadFocus = true;
}

/** Handles onFocusOut callback for WarEmptyState. */
export function onFocusOut(host: EmptyStateHost, event: FocusEvent): void {
  if (
    !(event.relatedTarget instanceof Node) ||
    !host.contains(event.relatedTarget)
  ) {
    host.hadFocus = false;
  }
}
