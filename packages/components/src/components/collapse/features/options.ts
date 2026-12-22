// The opt-in behaviour of WarCollapse: tooltip, hover and outside triggers,
// content provider, hash sync and line preview. It downloads when one of the
// properties that turn them on is set. It imports nothing at runtime.
import type { clamp } from '../../../base/variants.js';
import type { CollapseHost } from '../collapse-host.js';
import type { copy } from '../collapse-constants.js';
import type { observeResize } from '../reliability.js';

/** First-load helpers, passed in so the chunk imports nothing from the core. */
export interface TipHelpers {
  clamp: typeof clamp;
  copy: typeof copy;
}


/** Shows, delays or hides the tooltip after its hover, focus or content changed. */
export function syncTooltip(host: CollapseHost, { clamp, copy }: TipHelpers): void {
  const { hover, tooltip, focus } = host.tipState;
  if (!hover && !tooltip && !focus) host.tooltipDismissed = false;
  const fullHeader = host.usesHeaderTooltip;
  const hasContent = fullHeader
    ? Boolean(copy(host.hint)) ||
      host.shortenTitle(host.headerTitle) !== host.headerTitle ||
      Array.from(
        host.renderRoot.querySelectorAll<HTMLElement>('.title, .subtitle'),
      ).some((item) => item.scrollWidth > item.clientWidth)
    : Boolean(copy(host.tooltip));
  const shouldShow =
    (hover || tooltip || focus) && !host.tooltipDismissed && hasContent;
  if (!shouldShow || !fullHeader) {
    host.clock.clearTimeout(host.tooltipOpenTimer);
    host.tooltipOpenTimer = undefined;
    host.tooltipVisible = shouldShow;
  } else if (!host.tooltipVisible && host.tooltipOpenTimer === undefined) {
    host.tooltipOpenTimer = host.clock.setTimeout(
      () => {
        host.tooltipOpenTimer = undefined;
        host.tooltipVisible = true;
      },
      clamp(host.tooltipDelay, 0, 3000, 300),
    );
  }
}

/** Records that the pointer entered the header or the tooltip. */
export function setTipEntered(host: CollapseHost, part: 'hover' | 'tooltip', event?: PointerEvent): void {
  if (event?.pointerType === 'touch') return;
  host.clock.clearTimeout(host.tooltipTimers.hover);
  host.clock.clearTimeout(host.tooltipTimers.tooltip);
  host.tipState[part] = true;
  host.tipState[part === 'tooltip' ? 'hover' : 'tooltip'] = false;
  host.syncTooltip();
}

/** Records that the pointer left, after a short grace period. */
export function setTipLeft(host: CollapseHost, part: 'hover' | 'tooltip'): void {
  host.clock.clearTimeout(host.tooltipTimers[part]);
  // A short grace period lets the pointer travel onto the tooltip.
  host.tooltipTimers[part] = host.clock.setTimeout(() => {
    host.tipState[part] = false;
    host.syncTooltip();
  }, 150);
}

/** Opens a hover panel after the pointer rests on it. */
export function handlePointerEnter(host: CollapseHost, event: PointerEvent, limit: typeof clamp): void {
  host.clock.clearTimeout(host.hoverTimer);
  if (host.trigger === 'hover' && event.pointerType === 'mouse') {
    host.hoverTimer = host.clock.setTimeout(
      () => {
        void host.request(true, 'hover');
      },
      limit(host.enterDelay, 0, 3000, 100),
    );
  }
}

/** Closes a hover panel after the pointer leaves it. */
export function handlePointerLeave(host: CollapseHost, event: PointerEvent, limit: typeof clamp): void {
  host.clock.clearTimeout(host.hoverTimer);
  if (
    host.trigger === 'hover' &&
    event.pointerType === 'mouse' &&
    !host.matches(':focus-within')
  ) {
    host.hoverTimer = host.clock.setTimeout(
      () => {
        void host.request(false, 'hover');
      },
      limit(host.leaveDelay, 0, 3000, 150),
    );
  }
}

/** Opens the panel when its trigger receives focus. */
export function handleFocus(host: CollapseHost, event: FocusEvent): void {
  const path = event.composedPath();
  if (
    host.openOnFocus === true &&
    (path.includes(host.triggerButton!) ||
      !path.some(
        (entry) =>
          entry instanceof Element && entry.getAttribute('part') === 'header',
      ))
  )
    void host.request(true, 'focus');
}

/** Remembers a press that started outside the panel. */
export function handlePointerDown(host: CollapseHost, event: PointerEvent): void {
  host.outsidePointer =
    host.closeOnOutside === true && !event.composedPath().includes(host)
      ? event.pointerId
      : undefined;
}

/** Closes the panel when a press starts and ends outside it. */
export function handlePointerUp(host: CollapseHost, event: PointerEvent): void {
  if (
    host.outsidePointer !== undefined &&
    host.outsidePointer === event.pointerId &&
    !event.composedPath().includes(host)
  ) {
    void host.request(false, 'outside');
  }
  host.outsidePointer = undefined;
}

/** Calls the content provider and places what it returns in the panel. */
export async function loadProvided(host: CollapseHost): Promise<boolean> {
  const provider = host.contentProvider;
  if (!provider || !host.isConnected) return false;
  const attempt = (host.providedAttempt += 1);
  host.providing = true;
  try {
    const value = await provider();
    if (attempt !== host.providedAttempt) return false;
    const holder = host.ownerDocument.createElement('div');
    holder.setAttribute('data-war-provided', '');
    if (typeof value === 'string') holder.textContent = value;
    else if (value instanceof Node) holder.append(value);
    else
      throw new TypeError(
        'The content provider returned an unsupported value',
      );
    host.provided?.remove();
    host.provided = holder;
    host.append(holder);
    host.providedFailure = undefined;
    host.providedLoaded = true;
    host.removeProvidedError();
    host.removeAttribute('data-error');
    return true;
  } catch (error) {
    if (attempt !== host.providedAttempt) return false;
    host.providedFailure = error;
    host.setAttribute('data-error', '');
    host.showProvidedError();
    host.emit('collapse-error', {
      error,
      attempt,
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return false;
  } finally {
    if (attempt === host.providedAttempt) host.providing = false;
  }
}

/** Opens the panel when the page hash points at it or inside it. */
export function handleHash(host: CollapseHost): void {
  if (!host.isConnected) return;
  const hash = host.ownerDocument.defaultView?.location.hash.slice(1);
  if (!hash) return;
  let id: string;
  try {
    id = decodeURIComponent(hash);
  } catch {
    return;
  }
  const target = host.ownerDocument.getElementById(id);
  if (id === host.id || (target && host.contains(target)))
    void host.request(true, 'hash');
}

/** Writes the panel id to the page hash after it opens. */
export function syncHash(host: CollapseHost): void {
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  const url = new URL(view.location.href);
  url.hash = encodeURIComponent(host.id);
  if (url.href !== view.location.href) {
    if (host.hashSync === 'replace')
      view.history.replaceState(view.history.state, '', url);
    else view.history.pushState(view.history.state, '', url);
  }
}

/** Notes whether the text overflows the preview lines. */
export function updatePreview(host: CollapseHost): void {
  if (!host.autoToggle || !host.preview) return;
  const content =
    host.renderRoot.querySelector<HTMLElement>('[part=content]');
  if (!content) return;
  const height = parseFloat(
    host.ownerDocument.defaultView?.getComputedStyle(content).lineHeight ??
      '',
  );
  if (Number.isFinite(height) && height > 0) {
    host.overflows = content.scrollHeight > host.previewLines * height + 1;
  }
}

/** Watches the preview content and measures it again on resize. */
export function syncPreviewObserver(host: CollapseHost, watch: typeof observeResize): void {
  const content = host.renderRoot.querySelector('[part=content]');
  if (content)
    host.stopPreview = watch(content, () => updatePreview(host));
  updatePreview(host);
}
