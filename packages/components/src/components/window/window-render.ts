import { html, nothing } from 'lit';
import { renderBody, renderLiveRegions, renderGrips, renderHeader } from './window-render-parts.js';
import type { WindowHost } from './window-host.js';

/** Executes button for WarWindow. */
export function button(host: WindowHost, name: string, label: string, glyph: string, run: () => void) {
  return html`<button
    type="button"
    part="button ${name}-button"
    aria-label=${label}
    title=${label}
    @click=${run}
  >
    <span aria-hidden="true">${glyph}</span>
  </button>`;
}

/** Executes controls for WarWindow. */
export function controls(host: WindowHost) {
  const t = (key: string): string => host.text(key);
  const state = host.windowState;
  return host.buttons.split(/\s+/).map((name) => {
    if (name === 'minimize')
      return host.button(name, t('windowMinimize'), '–', () =>
        host.minimize('user'),
      );
    if (name === 'maximize')
      return state === 'maximized'
        ? host.button(name, t('windowRestore'), '❐', () =>
            host.restore('user'),
          )
        : host.button(name, t('windowMaximize'), '□', () =>
            host.maximize('user'),
          );
    if (name === 'fullscreen')
      return host.button(name, t('windowFullscreen'), '⛶', () =>
        state === 'fullscreen'
          ? host.restore('user')
          : host.fullscreen('user'),
      );
    if (name === 'move')
      return host.button(name, t('windowMove'), '✥', () =>
        host.startKeyboard('move'),
      );
    if (name === 'resize')
      return host.button(name, t('windowResize'), '⤡', () =>
        host.startKeyboard('resize'),
      );
    if (name === 'close' && !host.pinned)
      return host.button(
        name,
        t('windowClose'),
        '✕',
        () => void host.close('user'),
      );
    return nothing;
  });
}

/** Executes render for WarWindow. */
export function render(host: WindowHost) {
  // Windows never opened create no chrome, so hundreds of them stay cheap.
  if (!host.everShown) return nothing;
  const id = (part: string) =>
    host.testHooks ? `war-window-${part}` : nothing;
  const name = host.label || host.heading || host.text('windowLabel');
  return html`${
      host.modal
        ? html`<div class="backdrop" part="backdrop"></div>`
        : nothing
    }
    <div
      class="frame"
      part="frame"
      data-testid=${id('frame')}
      role="dialog"
      tabindex="-1"
      aria-label=${name}
      aria-describedby="description"
      aria-modal=${host.modal ? 'true' : nothing}
      @pointerdown=${host.onDragPointer}
    >
      ${renderHeader(host, id)}
      ${host.renderFeature('tabs')}
      ${
        host.mode
          ? html`<div class="hint" role="status">
              ${host.text(
                host.mode === 'move' ? 'windowMoveHint' : 'windowResizeHint',
              )}
            </div>`
          : nothing
      }
      ${host.renderFeature('status', 'ask', name)}
      ${renderBody(host, id, name)}
      <footer part="footer" class=${host.footerFilled ? 'filled' : ''}>
        <slot name="footer" @slotchange=${host.onFooterSlot}></slot>
      </footer>
    </div>
    ${renderGrips(host)}
    ${renderLiveRegions(host)}
    ${host.renderFeature('status', 'diagnostics')}
    ${host.renderFeature('snapOverlay')}`;
}
