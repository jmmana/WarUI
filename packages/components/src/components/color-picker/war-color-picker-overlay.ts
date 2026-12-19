import { type OverlayHost, features } from './features.js';
import { html, nothing } from 'lit';
import type { WarColorPickerOpenReason } from './types.js';
import { normalize, serializeColor } from './color.js';
import { position } from './war-color-picker-overlay-placement.js';
import { css } from './war-color-picker-overlay-styles.js';
import { trapFocus, grab, inert, inertOff } from './war-color-picker-overlay-focus.js';

function wireTrigger(h: OverlayHost): void {
  if (h.trigger !== 'custom' || h.displayMode === 'inline') return;
  const target = h.triggerElement;
  if (!target || target.tabIndex < 0)
    h.warn('Custom trigger must render a focusable control.');
  if (!target && h.isOpen) {
    h.requestOpen(false, 'programmatic');
    return;
  }
  if (!target) return;
  target.setAttribute('aria-haspopup', 'dialog');
  target.setAttribute('aria-expanded', String(h.isOpen));
  target.setAttribute('aria-controls', h.panelId);
  target.setAttribute('aria-disabled', String(h.disabled));
  if (h.disabled) {
    if (!target.hasAttribute('data-war-tabindex'))
      target.setAttribute('data-war-tabindex', String(target.tabIndex));
    target.tabIndex = -1;
  } else if (target.hasAttribute('data-war-tabindex')) {
    target.tabIndex = Number(target.getAttribute('data-war-tabindex'));
    target.removeAttribute('data-war-tabindex');
  }
}



function footer(h: OverlayHost) {
  return html`<div class="footer">
    <button
      type="button"
      data-action="cancel"
      @click=${() => h.requestOpen(false, 'escape')}
    >
      ${h.cancelLabel}
    </button>
    <button type="button" data-action="apply" @click=${() => apply(h)}>
      ${h.applyLabel}
    </button>
  </div>`;
}


function outside(h: OverlayHost, event: PointerEvent): void {
  if (h.isOpen && !event.composedPath().includes(h))
    requestOpen(h, false, 'outside');
}


function escape(h: OverlayHost, event: KeyboardEvent): void {
  if (event.key === 'Escape' && h.isOpen && event.composedPath().includes(h)) {
    event.preventDefault();
    requestOpen(h, false, 'escape');
  }
}


function triggerElement(h: OverlayHost): HTMLElement | undefined {
  if (h.trigger === 'custom')
    return (
      h.shadowRoot?.querySelector<HTMLElement>(
        '.custom button, .custom [tabindex], .custom a[href]',
      ) ??
      h.querySelector<HTMLElement>('[slot="trigger"]') ??
      undefined
    );
  return (
    h.shadowRoot?.querySelector<HTMLElement>('.trigger .swatch') ?? undefined
  );
}


function requestOpen(
  h: OverlayHost,
  open: boolean,
  reason: WarColorPickerOpenReason,
): void {
  if (h.disabled || h.displayMode === 'inline' || open === h.isOpen) return;
  if (open && h.trigger === 'custom' && !triggerElement(h)) {
    h.warn('Custom trigger must render a focusable control.');
    return;
  }
  if (open) {
    h.returnTarget = triggerElement(h);
    h.baseline = { ...h.color };
  } else if (h.confirming && reason !== 'select' && h.baseline) {
    h.color = normalize(h.baseline);
  }
  if (h.open === undefined) h.internalOpen = open;
  h.event('openChange', { open, reason });
  h.requestUpdate();
  void h.updateComplete.then(() => {
    if (open && h.isOpen)
      h.shadowRoot
        ?.querySelector<HTMLElement>('.panel [tabindex="0"], .panel input')
        ?.focus();
    else if (!h.isOpen && reason !== 'outside') h.returnTarget?.focus();
    else if (!h.isOpen) {
      // Outside pointer focus is assigned after pointerdown; wait for its default action.
      setTimeout(() => {
        const active = h.ownerDocument.activeElement;
        if (active === h.ownerDocument.body || active === h || !active)
          h.returnTarget?.focus();
      }, 0);
    }
  });
}


function watchAnchor(h: OverlayHost): void {
  h.observer?.disconnect();
  const anchor =
    h.anchorElement ?? h.shadowRoot?.querySelector<HTMLElement>('.trigger');
  const RO =
    (h as unknown as { resizeObserverImpl?: typeof ResizeObserver })
      .resizeObserverImpl ??
    (typeof ResizeObserver === 'undefined' ? undefined : ResizeObserver);
  if (anchor && RO) {
    h.observer = new RO(h.reposition);
    h.observer.observe(anchor);
  }
}


function updated(h: OverlayHost, changed: Map<PropertyKey, unknown>): void {
  if (h.isOpen !== h.wasOpen && h.displayMode !== 'inline') {
    if (h.isOpen) {
      h.returnTarget = triggerElement(h);
      h.shadowRoot
        ?.querySelector<HTMLElement>('.panel [tabindex="0"], .panel input')
        ?.focus();
    } else if (changed.has('open') && h.ownerDocument.activeElement === h) {
      h.returnTarget?.focus();
    }
    h.wasOpen = h.isOpen;
  }
  if (
    h.focusPanel &&
    (changed.has('panelOrder') || changed.has('sliderPosition'))
  ) {
    h.shadowRoot
      ?.querySelector<HTMLElement>(
        `[data-panel="${h.focusPanel}"] [tabindex], [data-panel="${h.focusPanel}"] input`,
      )
      ?.focus();
  }
  if (h.isOpen && h.displayMode !== 'inline') {
    position(h);
    if (changed.has('open') || changed.has('defaultOpen') || !h.observer)
      watchAnchor(h);
  } else {
    h.observer?.disconnect();
    h.observer = undefined;
  }
}


function placement(h: OverlayHost): string {
  return h.modalLike
    ? ''
    : `.overlay { left: ${h.geometry.x}px; top: ${h.geometry.y}px; width: ${h.geometry.width}px; }`;
}


function apply(h: OverlayHost): void {
  const before = h.baseline;
  const changed =
    !!before &&
    serializeColor(before, 'hsv') !== serializeColor(h.color, 'hsv');
  const detail = { value: h.currentValue, format: h.format };
  const wasConfirming = h.confirming;
  requestOpen(h, false, 'select');
  if (wasConfirming && changed) {
    h.event('valueChange', detail);
    h.onValueChange?.(detail);
  }
}


function swatch(h: OverlayHost) {
  return html`<button
    type="button"
    class="swatch"
    aria-label="Choose color"
    aria-haspopup="dialog"
    aria-expanded=${String(h.isOpen)}
    aria-controls=${h.panelId}
    ?disabled=${h.disabled}
    tabindex=${h.disabled ? -1 : 0}
    @click=${() => requestOpen(h, !h.isOpen, 'trigger')}
  >
    <canvas data-paint="swatch" aria-hidden="true"></canvas>
  </button>`;
}


function trigger(h: OverlayHost) {
  if (h.trigger === 'custom')
    return html`<div
      class="trigger custom"
      @keydown=${(event: KeyboardEvent) => {
        const target = event.composedPath()[0] as HTMLElement;
        if (!target.closest('button, a[href], input'))
          h.triggerProps.onKeyDown(event);
      }}
      @click=${() => requestOpen(h, !h.isOpen, 'trigger')}
    >
      <slot
        name="trigger"
        @slotchange=${() => {
          h.wireCustomTrigger();
          h.requestUpdate();
        }}
        >${h.triggerSlot?.(h.context)}</slot
      >
    </div>`;
  return html`<div class="trigger">
    ${h.trigger === 'input' && h.swatchPosition === 'end' ? h.textInput() : nothing}${swatch(h)}${h.trigger === 'input' && h.swatchPosition !== 'end' ? h.textInput() : nothing}
  </div>`;
}


features.overlay = {
  position,
  trapFocus,
  grab,
  footer,
  trigger,
  apply,
  placement,
  outside,
  escape,
  triggerElement,
  requestOpen,
  updated,
  css,
  inert,
  inertOff,
  wireTrigger,
};

