/** The step card and its placement. Loaded once `opened` is set. */
import { html, nothing, type TemplateResult } from 'lit';
import { type WarTourStep, safeHref } from '../tour-model.js';
import type { TourHost } from '../tour-host.js';
import { renderBody, renderProgress } from '../tour-card-body.js';

export { updatePosition as position, syncFollow as follow } from '../tour-card-geometry.js';

function renderCard(host: TourHost, step: WarTourStep): TemplateResult {
  const visible = host.visibleSteps;
  const last = !step.next && !step.branches && host.index === visible.at(-1);
  const type = step.type ?? 'card';
  return html`<div
    class="card ${host.mode === 'overlay' && host.isSheet ? 'sheet' : ''}"
    part="popover"
    role="dialog"
    aria-modal="false"
    aria-labelledby="title"
    aria-describedby="content"
    tabindex="-1"
    data-type=${type}
    data-testid="card"
    data-entrance=${step.entrance ?? host.entrance}
    @keydown=${host.onKey}
    @pointerenter=${() => host.hold(true)}
    @pointerleave=${() => host.hold(false)}
    @focusin=${() => host.hold(true)}
    @touchstart=${(event: TouchEvent) =>
      (host.touchX = event.touches[0]?.clientX ?? null)}
    @touchend=${(event: TouchEvent) => handleCardSwipe(host, event)}
  >
    ${renderBanners(host, step)} ${renderCardHeader(host, step, visible)}
    <div id="content" class="panel" part="content">
      ${
        host.waiting
          ? html`<p role="status">${host.text('tourWaiting')}</p>`
          : renderBody(host, step)
      }
    </div>
    ${host.hint ? html`<p role="alert">${host.hint}</p>` : nothing}
    ${
      host.autoAdvance
        ? html`<div
            class="timer"
            ?data-held=${host.held}
            data-ms=${step.delay ?? host.delay}
          ></div>`
        : nothing
    }
    ${host.confirming ? renderConfirmClose(host) : nothing}
    ${renderCardControls(host, step, visible, last)}
    ${renderCardExtras(host, step)}
  </div>`;
}

function renderButton(
  text: string,
  run: () => void,
  primary = false,
  disabled = false,
): TemplateResult {
  return html`<button
    type="button"
    class=${primary ? 'primary' : ''}
    ?disabled=${disabled}
    @click=${run}
  >
    ${text}
  </button>`;
}

function handleCardSwipe(host: TourHost, event: TouchEvent): void {
  const x = event.changedTouches[0]?.clientX;
  if (host.touchX === null || x === undefined) return;
  const moved = (x - host.touchX) * (host.direction === 'rtl' ? -1 : 1);
  host.touchX = null;
  if (moved < -50) host.next('swipe');
  else if (moved > 50) host.previous('swipe');
}

/** Renders the banners above the card. */
export function renderBanners(host: TourHost, step: WarTourStep): unknown {
  return html`${
    host.preview
      ? html`<div class="banner">
          ${host.text('tourPreview')} · ${step.id ?? host.index + 1}
        </div>`
      : nothing
  }
  ${
    host.sandbox
      ? html`<div class="banner">${host.text('tourSandbox')}</div>`
      : nothing
  }`;
}

/** Renders the card title row. */
export function renderCardHeader(
  host: TourHost,
  step: WarTourStep,
  visible: number[],
): unknown {
  if (host.hideHeader)
    return html`<h2 id="title" class="sr-only">${host.fill(step.title)}</h2>`;
  return html`<header>
    ${
      host.logo
        ? html`<img class="logo" src=${host.logo} alt=${host.logoAlt} />`
        : nothing
    }
    ${step.icon ? html`<span aria-hidden="true">${step.icon}</span>` : nothing}
    <h2 id="title">
      ${step.section ? html`<small>${step.section} · </small>` : nothing}
      ${
        host.showNumber
          ? html`${host.format(visible.indexOf(host.index) + 1)}. `
          : nothing
      }
      ${host.isolate(host.fill(step.title))}
    </h2>
    <slot name="header"></slot>
    ${
      host.pausable
        ? html`<button
            type="button"
            aria-label=${host.text('tourPause')}
            @click=${() => host.pause()}
          >
            –
          </button>`
        : nothing
    }
    ${
      host.hideClose
        ? nothing
        : html`<button
            type="button"
            aria-label=${host.text('tourClose')}
            @click=${() => host.requestClose('button')}
          >
            ×
          </button>`
    }
  </header>`;
}

/** Renders the close confirmation. */
export function renderConfirmClose(host: TourHost): TemplateResult {
  return html`<div class="row" role="alert">
    <span>${host.text('tourConfirmClose')}</span>
    ${renderButton(host.text('tourLeave'), () => host.stop('closed', 'button'))}
    ${renderButton(host.text('tourStay'), () => {
      host.confirming = false;
      host.requestUpdate();
    })}
  </div>`;
}

/** Renders the step navigation buttons. */
export function renderCardControls(
  host: TourHost,
  step: WarTourStep,
  visible: number[],
  last: boolean,
): unknown {
  return html`<footer part="controls">
      ${renderProgress(host)}
      <span class="grow"></span>
      ${(step.actions ?? []).map((action) =>
        renderButton(action.label, () => {
          host.send('action', { id: action.id, step: step.id ?? '' });
        }),
      )}
      ${(step.branches ?? []).map((branch) =>
        renderButton(
          branch.label,
          () => host.goTo(branch.next, 'button'),
          true,
        ),
      )}
      ${renderButton(
        host.prevLabel || host.text('tourBack'),
        () => host.previous('button'),
        false,
        !host.trail.length && host.index === visible[0],
      )}
      ${
        step.branches
          ? nothing
          : renderButton(
              last
                ? host.finishLabel || host.text('tourFinish')
                : host.nextLabel || host.text('tourNext'),
              () => host.next('button'),
              true,
              host.waiting,
            )
      }
    </footer>
    ${renderSkip(host, last)}`;
}

function renderSkip(host: TourHost, last: boolean): unknown {
  if (!host.skippable || last) return nothing;
  return html`<div class="row">
    ${renderButton(host.text('tourSkip'), () => host.skip('button'))}
  </div>`;
}

/** Renders the optional card extras. */
export function renderCardExtras(host: TourHost, step: WarTourStep): unknown {
  return html`${
      host.dontShowAgain
        ? html`<label
            ><input
              type="checkbox"
              .checked=${host.saved.hidden.includes(host.tour)}
              @change=${(event: Event) => {
                const on = (event.target as HTMLInputElement).checked;
                host.saved.hidden = host.saved.hidden.filter(
                  (name) => name !== host.tour,
                );
                if (on) host.saved.hidden.push(host.tour);
                host.save();
              }}
            />
            ${host.text('tourHide')}</label
          >`
        : nothing
    }
    ${
      step.link && safeHref(step.link.href)
        ? html`<a href=${step.link.href} target="_blank" rel="noopener"
            >${step.link.label}</a
          >`
        : nothing
    }
    ${step.footer ? html`<small>${host.fill(step.footer)}</small>` : nothing}
    <slot name="footer"></slot>
    <slot name="tooltip"></slot>`;
}

/** Renders the step card. */
export function render(host: TourHost, step: WarTourStep): unknown {
  return renderCard(host, step);
}
