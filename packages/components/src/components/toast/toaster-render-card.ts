import { html, nothing } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { repeat } from 'lit/directives/repeat.js';
import { shouldMirrorIcon } from './toast-i18n.js';
import type { WarToastSnapshot, WarToastType } from './toast-store.js';
import { icons, setStyles } from './toaster-constants.js';
import type { ToasterHost } from './toaster-host.js';
import type { WarToaster } from './war-toaster.js';

/** Resolves icon, close-button visibility, ARIA role, and custom content for a toast card. */
function resolveToastCardMeta(host: ToasterHost, toast: WarToastSnapshot) {
  const icon = toast.icon === null ? null : (toast.icon ?? icons[toast.type as WarToastType]);
  const closeMode = toast.closeButton ?? host.closeButton;
  const hasClose =
    (closeMode !== 'never' &&
      (closeMode !== 'auto' || !Number.isFinite(toast.duration) || !(toast.action || toast.actions?.length))) ||
    (host.swipe && host.swipeDismissAlternative);
  const failed = host.actionState.get(toast.id)?.failed;
  const role = host.liveRegions === 'off' ? host.roleFor(toast) : 'group';
  const content = toast.render ? host.renderedContent(toast) : undefined;
  return { icon, closeMode, hasClose, failed, role, content, headless: Boolean(toast.headless && content) };
}

/** Executes renderToast for WarToaster. */
export function renderToast(host: ToasterHost, toast: WarToastSnapshot, depth: number, index: number) {
  const { icon, closeMode, hasClose, failed, role, content, headless } = resolveToastCardMeta(host, toast);
  const names = host.classNames;
  return html`<div
    part="toast"
    class=${[names?.toast, toast.className].filter(Boolean).join(' ')}
    role=${headless ? nothing : role}
    aria-atomic=${headless || host.liveRegions !== 'off' ? nothing : 'true'}
    ?data-headless=${headless}
    aria-labelledby=${toast.role ? `${toast.id}-title` : nothing}
    aria-describedby=${toast.role && toast.description ? `${toast.id}-desc` : nothing}
    dir=${toast.chromeDir ?? toast.dir ?? nothing}
    lang=${toast.lang ?? nothing}
    data-writing-mode=${toast.writingMode && toast.writingMode !== 'inherit' ? toast.writingMode : nothing}
    data-text-orientation=${toast.textOrientation ?? nothing}
    data-variant-style=${toast.variant ?? nothing}
    data-lines=${toast.lines ? Math.min(6, Math.max(1, Math.round(toast.lines))) : nothing}
    ?data-expanded=${host.expanded.has(toast.id)}
    data-position=${host.position}
    data-index=${index}
    ?data-front=${depth === 0}
    ?data-paused=${toast.state === 'paused'}
    @pointerdown=${(event: PointerEvent) => host.onPointerDown(event, toast)}
    @pointermove=${(event: PointerEvent) => host.onPointerMove(event)}
    @pointerup=${(event: PointerEvent) => host.onPointerUp(event)}
    @pointercancel=${(event: PointerEvent) => host.onPointerUp(event)}
    data-type=${toast.type}
    data-state=${toast.state}
    data-toast-id=${toast.id}
    data-testid=${`war-toast-${toast.type}`}
    data-close=${closeMode}
    ${ref((el) =>
      el instanceof HTMLElement
        ? setStyles(el, `--depth:${depth};${toast.style ?? ''}`)
        : undefined,
    )}
    @pointerenter=${() => {
      if (!host.noPauseOnHover) host.pause(toast.id, 'hover');
    }}
    @pointerleave=${() => host.resume(toast.id, 'hover')}
    @focusin=${(event: FocusEvent) => host.onFocusIn(event, toast.id)}
    @focusout=${(event: FocusEvent) => host.onFocusOut(event, toast.id)}
    @keydown=${(event: KeyboardEvent) => host.onToastKey(event, toast)}
    @click=${(event: MouseEvent) => host.onBodyClick(event, toast)}
  >
    ${headless ? content : host.renderFrame(toast, content, icon, hasClose, failed)}
  </div>`;
}

/** Renders the toast icon with directional RTL mirroring when enabled. */
function renderFrameIcon(host: ToasterHost, toast: WarToastSnapshot, icon: unknown) {
  if (!icon) return nothing;
  const mirror = shouldMirrorIcon(
    toast.iconMirror,
    icon,
    toast.iconDirectional,
    (toast.chromeDir ?? toast.dir ?? host.localize.direction) === 'rtl',
  );
  return html`<span part="icon" aria-hidden="true" ?data-mirror=${mirror}>${icon}</span>`;
}

/** Renders the toast close button with a localized accessible label. */
function renderFrameClose(host: ToasterHost, toast: WarToastSnapshot, hasClose: boolean) {
  if (!hasClose) return nothing;
  const label =
    toast.closeLabel ??
    (host.messages?.['toastCloseWithTitle'] && typeof toast.message === 'string'
      ? host.text('toastCloseWithTitle', { title: toast.message })
      : host.text('toastClose'));
  return html`<button part="close" class=${host.classNames?.close ?? ''} type="button" aria-label=${label} @click=${() => host.close(toast.id, 'user')}>×</button>`;
}

/** Executes renderFrame for WarToaster. */
export function renderFrame(host: ToasterHost, toast: WarToastSnapshot, content: Node | null | undefined, icon: unknown, hasClose: boolean, failed: string | undefined,) {
  const names = host.classNames;
  return html`
    ${host.renderAvatar(toast)}
    ${renderFrameIcon(host, toast, icon)}
    <div class="body" dir=${toast.contentDir ?? nothing}>
      ${toast.header ? html`<div part="header">${toast.header}</div>` : nothing}
      ${content ? html`<div part="content">${content}</div>` : host.renderText(toast)}
      ${content ? nothing : host.renderExtras(toast)}
      ${host.renderTimestamp(toast)}
      ${toast.footer ? html`<div part="footer">${toast.footer}</div>` : nothing}
      ${host.renderInput(toast)}
      ${
        failed
          ? html`<div part="error">
              ${
                failed.startsWith('input:')
                  ? failed.slice(6)
                  : host.text('toastActionFailed')
              }
            </div>`
          : nothing
      }
    </div>
    ${
      toast.count > 1
        ? html`<span
            part="count"
            aria-label=${host.text('toastRepeated', {
              count: toast.count,
            })}
            >×${toast.count}</span
          >`
        : nothing
    }
    ${host.renderActions(toast)}
    ${renderFrameClose(host, toast, hasClose)}
    ${host.renderProgress(toast)}
  `;
}

