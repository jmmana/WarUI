import { html, nothing } from 'lit';
import { normalize, serializeColor } from './color.js';
import { features, type OverlayHost } from './features.js';
import type { WarColorPickerOpenReason, WarColorPickerSide } from './types.js';

function position(h: OverlayHost): void {
  if (!h.isOpen || h.displayMode === 'inline' || h.modalLike) return;
  const anchor =
    h.anchorElement ??
    (h.trigger === 'custom'
      ? h.triggerElement
      : h.shadowRoot?.querySelector<HTMLElement>('.trigger'));
  const panel = h.shadowRoot?.querySelector<HTMLElement>('.overlay');
  if (!anchor || !panel) return;
  const rect = anchor.getBoundingClientRect(),
    size = panel.getBoundingClientRect();
  const viewport = h.ownerDocument.defaultView;
  const vw = viewport?.innerWidth ?? 1024,
    vh = viewport?.innerHeight ?? 768;
  const width =
    h.displayMode === 'dropdown' && h.matchTriggerWidth
      ? Math.max(h.minPanelWidth, rect.width)
      : Math.max(
          h.minPanelWidth,
          h.size === 'compact' ? 180 : h.size === 'expanded' ? 320 : 240,
        );
  const height = size.height;
  const rtl = viewport?.getComputedStyle(h).direction === 'rtl';
  const [rawSide, align = 'center'] = h.placement.split('-') as [
    WarColorPickerSide,
    string?,
  ];
  const fits = (side: WarColorPickerSide): boolean =>
    side === 'bottom'
      ? rect.bottom + h.offset + height <= vh
      : side === 'top'
        ? rect.top - h.offset - height >= 0
        : side === 'start'
          ? rtl
            ? rect.right + h.offset + width <= vw
            : rect.left - h.offset - width >= 0
          : rtl
            ? rect.left - h.offset - width >= 0
            : rect.right + h.offset + width <= vw;
  const opposite = {
    top: 'bottom',
    bottom: 'top',
    start: 'end',
    end: 'start',
  } as const;
  const side =
    h.flip && !fits(rawSide) && fits(opposite[rawSide])
      ? opposite[rawSide]
      : rawSide;
  const vertical = side === 'top' || side === 'bottom';
  const left =
    side === 'bottom' || side === 'top'
      ? align === 'start'
        ? rtl
          ? rect.right - width
          : rect.left
        : align === 'end'
          ? rtl
            ? rect.left
            : rect.right - width
          : rect.left + rect.width / 2 - width / 2
      : (side === 'start') !== rtl
        ? rect.left - h.offset - width
        : rect.right + h.offset;
  const top = vertical
    ? side === 'bottom'
      ? rect.bottom + h.offset
      : rect.top - h.offset - height
    : align === 'start'
      ? rect.top
      : align === 'end'
        ? rect.bottom - height
        : rect.top + rect.height / 2 - height / 2;
  let x = left,
    y = top;
  if (h.shift) {
    x = Math.max(8, Math.min(x, vw - width - 8));
    y = Math.max(8, Math.min(y, vh - height - 8));
  }
  const inline = h.portalTarget === 'inline';
  const origin = inline ? h.getBoundingClientRect() : { left: 0, top: 0 };
  const geometry = { x: x - origin.left, y: y - origin.top, width };
  panel.dataset.placement = side;
  panel.dataset.portal = h.portalTarget;
  if (JSON.stringify(geometry) !== JSON.stringify(h.geometry)) {
    h.geometry = geometry;
    h.requestUpdate();
  }
}
function trapFocus(h: OverlayHost, event: KeyboardEvent): void {
  if (event.key !== 'Tab' || !h.modalLike) return;
  const items = [
    ...(h.shadowRoot?.querySelectorAll<HTMLElement>(
      '.overlay [tabindex="0"], .overlay input, .overlay button',
    ) ?? []),
  ].filter((n) => !n.hasAttribute('disabled'));
  if (!items.length) return;
  const active = h.shadowRoot?.activeElement as HTMLElement | null;
  const first = items[0]!,
    last = items[items.length - 1]!;
  if (event.shiftKey && (active === first || !active)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function grab(h: OverlayHost) {
  return html`<div
    class="grab"
    data-grab
    @pointerdown=${(event: PointerEvent) => {
      if (h.dismissOnSwipe)
        h.swipeStart = { id: event.pointerId, y: event.clientY };
    }}
    @pointerup=${(event: PointerEvent) => {
      const start = h.swipeStart;
      h.swipeStart = undefined;
      if (start && event.clientY - start.y > 40) h.requestOpen(false, 'escape');
    }}
    @pointercancel=${() => {
      h.swipeStart = undefined;
    }}
  >
    <button
      type="button"
      data-action="close"
      aria-label="Close color picker"
      @click=${() => h.requestOpen(false, 'escape')}
    ></button>
  </div>`;
}

function inertOff(h: OverlayHost): void {
  for (const child of h.inerted) child.removeAttribute('inert');
  h.inerted = [];
}
function inert(h: OverlayHost): void {
  const body = h.ownerDocument.body;
  if (h.modalLike && h.isOpen) {
    if (h.inerted.length) return;
    for (const child of Array.from(body.children) as HTMLElement[]) {
      if (child.contains(h) || child.hasAttribute('inert')) continue;
      child.setAttribute('inert', '');
      h.inerted.push(child);
    }
  } else {
    for (const child of h.inerted) child.removeAttribute('inert');
    h.inerted = [];
  }
}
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

const css = `
  .overlay.modal,
  .overlay.bottom-sheet {
    z-index: calc(var(--war-overlay-z-index, 1000) + 1);
  }
  .overlay.modal {
    inset: 50% auto auto 50%;
    transform: translate(-50%, -50%);
  }
  .overlay.bottom-sheet {
    inset: auto 0 0 0;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    padding-bottom: calc(
      var(--war-color-picker-gap, 12px) + env(safe-area-inset-bottom, 0px)
    );
    animation: war-color-picker-slide 200ms ease-out;
  }
  .overlay[data-sheet-height='half'] {
    min-height: 50vh;
  }
  .overlay[data-sheet-height='full'] {
    min-height: calc(100vh - 16px);
  }
  .grab {
    display: flex;
    justify-content: center;
    touch-action: none;
  }
  .grab button {
    width: 48px;
    height: 24px;
    border: 0;
    background: var(--war-color-border);
    border-radius: 12px;
  }
  @keyframes war-color-picker-slide {
    from {
      transform: translateY(100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .overlay.bottom-sheet {
      animation: none;
    }
  }
`;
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
