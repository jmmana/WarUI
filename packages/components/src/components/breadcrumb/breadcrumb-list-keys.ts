import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Handles onListKey callback for WarBreadcrumb. */
export function handleListKeydown(host: BreadcrumbHost, event: KeyboardEvent): void {
  if (host.keyboard !== 'roving') return;
  const links = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>(
      'ol a[part="link"], ol [part="ellipsis"]',
    ),
  );
  const at = links.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const rtl = host.keyDirection === 'logical' && host.direction === 'rtl';
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  const next =
    event.key === forward
      ? at + 1
      : event.key === back
        ? at - 1
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? links.length - 1
            : -1;
  if (next < 0) return;
  event.preventDefault();
  links[(next + links.length) % links.length]?.focus();
}
