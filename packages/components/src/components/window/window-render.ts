import { html, nothing } from 'lit';
import type { WarWindowLifecycleDetail } from './window-types.js';
import { EDGES } from './window-constants.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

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
      <header
        part="header"
        data-testid=${id('header')}
        tabindex=${host.keyboardMove || host.mode ? '0' : nothing}
        @dblclick=${(event: Event) => {
          if (
            !host.buttons.includes('maximize') ||
            (event.composedPath()[0] as Element).closest('button')
          )
            return;
          if (host.windowState === 'maximized') host.restore('user');
          else host.maximize('user');
        }}
      >
        <slot name="icon">
          ${
            host.icon
              ? html`<span aria-hidden="true">${host.icon}</span>`
              : nothing
          }
        </slot>
        <div class="titles">
          <slot name="header">
            <div class="heading" part="heading" title=${host.heading}>
              <bdi>${host.heading}</bdi>
            </div>
            ${
              host.subtitle
                ? html`<div class="subtitle" part="subtitle">
                    ${host.subtitle}
                  </div>`
                : nothing
            }
          </slot>
        </div>
        ${host.renderFeature('status', 'badges')}
        <div class="actions" part="actions">
          <slot name="actions"></slot>
        </div>
        ${host.controls()}
      </header>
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
      <div
        class="body"
        part="body"
        data-testid=${id('body')}
        role="group"
        aria-label=${name}
      >
        ${host.renderFeature('status', 'busy')}
        ${
          host.loadState === 'loading'
            ? html`<div class="status" role="status">
                ${host.text('windowLoading')}
              </div>`
            : host.loadState === 'error'
              ? html`<div class="status" role="alert">
                  ${host.text('windowLoadError')}
                  <button type="button" @click=${() => host.retry()}>
                    ${host.text('windowRetry')}
                  </button>
                </div>`
              : nothing
        }
        ${
          host.failure
            ? html`<div class="status" role="alert">
                ${host.text('windowError')}
                <button
                  type="button"
                  @click=${() => {
                    host.failure = null;
                    host.requestUpdate();
                    host.emit<WarWindowLifecycleDetail>('retry', {
                      cause: 'user',
                    });
                  }}
                >
                  ${host.text('windowRetry')}
                </button>
              </div>`
            : nothing
        }
        ${host.renderFeature('iframe')}
        <slot ?hidden=${!!host.failure}>
          <slot name="empty"></slot>
        </slot>
      </div>
      <footer part="footer" class=${host.footerFilled ? 'filled' : ''}>
        <slot name="footer" @slotchange=${host.onFooterSlot}></slot>
      </footer>
    </div>
    ${
      host.resizable && host.windowState === 'normal' && !host.collapsed
        ? EDGES.map(
            (edge) =>
              html`<div
                class="grip ${edge}"
                part="grip"
                data-edge=${edge}
                @pointerdown=${(event: PointerEvent) =>
                  host.onGripPointer(edge, event)}
              ></div>`,
          )
        : nothing
    }
    <div
      id="description"
      part="text-alternative"
      class=${host.textAlternative === 'visible' ? 'alt' : 'sr'}
      ?hidden=${host.textAlternative === 'none' || !host.shown}
    >
      ${host.description} ${host.shown ? host.describe() : ''}
    </div>
    <div class="sr" role="status" aria-live="polite">
      ${host.announcement}
    </div>
    ${host.renderFeature('status', 'diagnostics')}
    ${host.renderFeature('snapOverlay')}`;
}
