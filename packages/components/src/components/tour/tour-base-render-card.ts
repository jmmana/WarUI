import { type WarTourStep, safeHref } from './tour-model.js';
import { type TemplateResult, html, nothing } from 'lit';
import { getTourHost } from './tour-host.js';
import { WarTourBaseRender } from './tour-base-render.js';

/** Card rendering of the tour. */
export abstract class WarTourBaseRenderCard extends WarTourBaseRender {
  private renderCard(step: WarTourStep): TemplateResult {
    const host = getTourHost(this);
    const visible = this.visibleSteps;
    const last = !step.next && !step.branches && this.index === visible.at(-1);
    const type = step.type ?? 'card';
    return html`<div
      class="card ${this.mode === 'overlay' && this.isSheet ? 'sheet' : ''}"
      part="popover"
      role="dialog"
      aria-modal="false"
      aria-labelledby="title"
      aria-describedby="content"
      tabindex="-1"
      data-type=${type}
      data-testid="card"
      data-entrance=${step.entrance ?? this.entrance}
      @keydown=${host.onKey}
      @pointerenter=${() => host.hold(true)}
      @pointerleave=${() => host.hold(false)}
      @focusin=${() => host.hold(true)}
      @touchstart=${(event: TouchEvent) =>
        (host.touchX = event.touches[0]?.clientX ?? null)}
      @touchend=${(event: TouchEvent) => this.handleCardSwipe(event)}
    >
      ${this.renderBanners(step)}
      ${this.renderCardHeader(step, visible)}
      <div id="content" class="panel" part="content">
        ${
          host.waiting
            ? html`<p role="status">${this.text('tourWaiting')}</p>`
            : host.renderBody(step)
        }
      </div>
      ${host.hint ? html`<p role="alert">${host.hint}</p>` : nothing}
      ${
        this.autoAdvance
          ? html`<div
              class="timer"
              ?data-held=${host.held}
              data-ms=${step.delay ?? this.delay}
            ></div>`
          : nothing
      }
      ${host.confirming ? this.renderConfirmClose() : nothing}
      ${this.renderCardControls(step, visible, last)}
      ${this.renderCardExtras(step)}
    </div>`;
  }
  private renderButton(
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
  private handleCardSwipe(event: TouchEvent): void {
    const host = getTourHost(this);
    const x = event.changedTouches[0]?.clientX;
    if (host.touchX === null || x === undefined) return;
    const moved = (x - host.touchX) * (this.direction === 'rtl' ? -1 : 1);
    host.touchX = null;
    if (moved < -50) this.next('swipe');
    else if (moved > 50) this.previous('swipe');
  }
  private renderBanners(step: WarTourStep): unknown {
    return html`${
      this.preview
        ? html`<div class="banner">
            ${this.text('tourPreview')} · ${step.id ?? this.index + 1}
          </div>`
        : nothing
    }
    ${
      this.sandbox
        ? html`<div class="banner">${this.text('tourSandbox')}</div>`
        : nothing
    }`;
  }
  private renderCardHeader(step: WarTourStep, visible: number[]): unknown {
    const host = getTourHost(this);
    if (this.hideHeader)
      return html`<h2 id="title" class="sr-only">${host.fill(step.title)}</h2>`;
    return html`<header>
      ${
        this.logo
          ? html`<img class="logo" src=${this.logo} alt=${this.logoAlt} />`
          : nothing
      }
      ${step.icon ? html`<span aria-hidden="true">${step.icon}</span>` : nothing}
      <h2 id="title">
        ${step.section ? html`<small>${step.section} · </small>` : nothing}
        ${
          this.showNumber
            ? html`${this.format(visible.indexOf(this.index) + 1)}. `
            : nothing
        }
        ${this.isolate(host.fill(step.title))}
      </h2>
      <slot name="header"></slot>
      ${
        this.pausable
          ? html`<button
              type="button"
              aria-label=${this.text('tourPause')}
              @click=${() => this.pause()}
            >
              –
            </button>`
          : nothing
      }
      ${
        this.hideClose
          ? nothing
          : html`<button
              type="button"
              aria-label=${this.text('tourClose')}
              @click=${() => host.requestClose('button')}
            >
              ×
            </button>`
      }
    </header>`;
  }
  private renderConfirmClose(): TemplateResult {
    const host = getTourHost(this);
    return html`<div class="row" role="alert">
      <span>${this.text('tourConfirmClose')}</span>
      ${this.renderButton(this.text('tourLeave'), () =>
        this.stop('closed', 'button'),
      )}
      ${this.renderButton(this.text('tourStay'), () => {
        host.confirming = false;
        this.requestUpdate();
      })}
    </div>`;
  }
  private renderCardControls(
    step: WarTourStep,
    visible: number[],
    last: boolean,
  ): unknown {
    const host = getTourHost(this);
    return html`<footer part="controls">
        ${host.renderProgress()}
        <span class="grow"></span>
        ${(step.actions ?? []).map((action) =>
          this.renderButton(action.label, () => {
            this.send('action', { id: action.id, step: step.id ?? '' });
          }),
        )}
        ${(step.branches ?? []).map((branch) =>
          this.renderButton(
            branch.label,
            () => this.goTo(branch.next, 'button'),
            true,
          ),
        )}
        ${this.renderButton(
          this.prevLabel || this.text('tourBack'),
          () => this.previous('button'),
          false,
          !host.trail.length && this.index === visible[0],
        )}
        ${
          step.branches
            ? nothing
            : this.renderButton(
                last
                  ? this.finishLabel || this.text('tourFinish')
                  : this.nextLabel || this.text('tourNext'),
                () => this.next('button'),
                true,
                host.waiting,
              )
        }
      </footer>
      ${
        this.skippable && !last
          ? html`<div class="row">
              ${this.renderButton(this.text('tourSkip'), () =>
                this.skip('button'),
              )}
            </div>`
          : nothing
      }`;
  }
  private renderCardExtras(step: WarTourStep): unknown {
    const host = getTourHost(this);
    return html`${
      this.dontShowAgain
        ? html`<label
            ><input
              type="checkbox"
              .checked=${host.saved.hidden.includes(this.tour)}
              @change=${(event: Event) => {
                const on = (event.target as HTMLInputElement).checked;
                host.saved.hidden = host.saved.hidden.filter(
                  (name) => name !== this.tour,
                );
                if (on) host.saved.hidden.push(this.tour);
                host.save();
              }}
            />
            ${this.text('tourHide')}</label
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
}
