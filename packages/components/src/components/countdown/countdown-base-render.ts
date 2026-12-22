import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { parseSpan, parseTarget } from './countdown-time.js';
import { enumOr } from '../../base/variants.js';
import type { WarCountdownDirection } from './countdown-types.js';

import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseValue } from './countdown-base-value.js';

/** Templates of the countdown. */
export abstract class CountdownBaseRender extends CountdownBaseValue {
  /** Render, run by the default mount. @exception default-path */
  protected override render() {
    const host = getCountdownHost(this);
    const direction = host.way();
    const ms = direction === 'up' ? host.elapsedMs : host.remainingMs;
    const finished = host.current === 'finished' && direction === 'down';
    const hasFinished = !!host.finishedText || this.hasFinishedSlot();
    const urgency = this.urgency();
    const total = this.totalMs();
    const left =
      direction === 'down' && total > 0 ? Math.min(ms / total, 1) : 0;
    const share =
      host.progressFrom !== undefined && total > 0 ? 1 - left : left;
    return html`${this.renderBase(ms, direction, finished, hasFinished, urgency, share)}${this.renderExtras()}`;
  }

  /** Timer element with the value, finished slot, actions and progress. @exception default-path */
  private renderBase(
    ms: number,
    direction: WarCountdownDirection,
    finished: boolean,
    hasFinished: boolean,
    urgency: string | undefined,
    share: number,
  ) {
    const host = getCountdownHost(this);
    return html`<div
        part="base"
        role="timer"
        aria-live="off"
        aria-atomic="true"
        aria-label=${ifDefined(host.label || undefined)}
        aria-describedby=${ifDefined(host.description || host.hint ? [host.description ? 'desc' : '', host.hint ? 'hint' : ''].filter(Boolean).join(' ') : undefined)}
        data-state=${host.current}
        data-print-text=${ifDefined(host.printText ? '' : undefined)}
        data-urgency=${ifDefined(urgency)}
        data-layout=${host.layout === 'cards' ? 'cards' : 'inline'}
      >
        ${
          finished && hasFinished
            ? html`<span part="finished"
                ><slot name="finished">${host.finishedText}</slot></span
              >`
            : host.renderValue(ms, direction)
        }
        ${
          host.printText
            ? html`<span part="print-text">${host.printText}</span>`
            : nothing
        }
        ${
          finished
            ? html`<span part="action"><slot name="action"></slot></span>`
            : nothing
        }
        ${this.renderOverlay(finished, urgency, share)}
      </div>`;
  }

  /** Background slots, progress bar and urgency mark of the timer. @exception default-path */
  private renderOverlay(
    finished: boolean,
    urgency: string | undefined,
    share: number,
  ) {
    const host = getCountdownHost(this);
    return html`
        ${
          host.page
            ? html`<slot name="background"></slot>${
                  finished ? html`<slot name="reveal"></slot>` : nothing
                }`
            : nothing
        }
        ${this.renderProgress(share)}
        ${
          urgency
            ? html`<span part="urgency-mark" aria-hidden="true"
                >${urgency === 'danger' ? '!!' : '!'}</span
              >`
            : nothing
        }
    `;
  }

  /** Description, hint, text alternative and announcement elements. @exception default-path */
  private renderExtras() {
    const host = getCountdownHost(this);
    return html`${
        host.description
          ? html`<span id="desc" class="sr">${host.description}</span>`
          : nothing
      }
      ${
        host.hint
          ? html`<span
              id="hint"
              part="hint"
              role="tooltip"
              ?hidden=${!host.hintOpen}
              >${host.hint}</span
            >`
          : nothing
      }
      ${
        host.textAlt
          ? html`<span
              part="text-alt"
              class=${host.textAlt === 'sr' ? 'sr' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }
      <span
        part="announcement"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        >${host.announcement}</span
      >`;
  }

  /** Has finished slot, run by the default mount. @exception default-path */
  private hasFinishedSlot(): boolean {
    return !!this.querySelector(':scope > [slot="finished"]');
  }

  /** Urgency, run by the default mount. @exception default-path */
  private urgency(): 'danger' | 'warning' | undefined {
    const host = getCountdownHost(this);
    if (host.current !== 'running' || host.way() !== 'down') return undefined;
    const danger = parseSpan(host.dangerAt);
    const warning = parseSpan(host.warningAt);
    if (danger !== undefined && host.remainingMs <= danger) return 'danger';
    if (warning !== undefined && host.remainingMs <= warning) return 'warning';
    return undefined;
  }

  /** Total ms, run by the default mount. @exception default-path */
  private totalMs(): number {
    const host = getCountdownHost(this);
    const from = parseTarget(host.progressFrom, host.timeZone);
    if (from !== undefined && host.activeInstant !== undefined)
      return Math.max(host.activeInstant - from, 0);
    const span = parseSpan(host.duration);
    return host.usesStart() && span !== undefined ? span : host.peakMs;
  }

  /** Render progress, run by the default mount. @exception default-path */
  private renderProgress(share: number) {
    const host = getCountdownHost(this);
    const mode = enumOr(host.progress, ['ring', 'bar'] as const, undefined);
    if (!mode) return nothing;
    const percent = Math.round(share * 1000) / 10;
    const label = host.showPercent
      ? html`<span part="percent">${Math.round(percent)}%</span>`
      : nothing;
    return html`${label}${
      mode === 'bar'
        ? html`<span part="progress" data-kind="bar" aria-hidden="true"
            ><span part="progress-fill" style="inline-size:${percent}%"></span
          ></span>`
        : html`<svg
            part="progress"
            data-kind="ring"
            viewBox="0 0 36 36"
            aria-hidden="true"
          >
            <circle
              class="track"
              cx="18"
              cy="18"
              r="16"
              pathLength="100"
            ></circle>
            <circle
              class="fill"
              cx="18"
              cy="18"
              r="16"
              pathLength="100"
              stroke-dasharray="${percent} 100"
            ></circle>
          </svg>`
    }`;
  }

}
