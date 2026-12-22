import { html, nothing } from 'lit';

import { splitTime, spokenDuration, formatParts } from './countdown-time.js';
import { featuresLoading } from '../../base/features.js';
import { enumOr } from '../../base/variants.js';
import type { WarCountdownDirection } from './countdown-types.js';
import { parseFraction } from './countdown-display.js';
import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseAnnounce } from './countdown-base-announce.js';

/** Value templates of the countdown: text and plain clock; unit cells and custom templates are in the
 * segments feature. */
export abstract class CountdownBaseValue extends CountdownBaseAnnounce {
  /** True once the segments chunk failed to load; later retries keep the clock. */
  private hasSegmentsFailed = false;

  /** Custom content of the trigger for the selected option. */
  protected renderValue(ms: number, direction: WarCountdownDirection) {
    const host = getCountdownHost(this);
    const template = (host.template ?? '').trim();
    const mode = enumOr(
      host.format,
      ['clock', 'units', 'text'] as const,
      'clock',
    );
    const locale = host.i18n.locale;
    if (template) return this.renderSegmentsOrClock(ms, direction, mode);
    const fraction = parseFraction(host.fraction);
    if (mode === 'text') {
      const parts = splitTime(
        direction === 'down' ? Math.ceil(ms / 1000) * 1000 : ms,
        direction,
      );
      const time = spokenDuration(parts, locale);
      return html`<span part="value"
        >${host.i18n.message(
          direction === 'down'
            ? 'countdownTextRemaining'
            : 'countdownTextElapsed',
          { time },
        )}</span
      >`;
    }
    const plain =
      mode === 'clock' &&
      !host.compact &&
      !host.labels &&
      !host.hideEmpty &&
      fraction === 0 &&
      host.digitAnimation === 'none' &&
      host.layout !== 'cards' &&
      host.units === undefined &&
      host.separator === ':';
    if (plain) return this.renderClockText(ms, direction);
    return this.renderSegmentsOrClock(ms, direction, mode);
  }

  /** The time as plain clock digits. */
  private renderClockText(ms: number, direction: WarCountdownDirection) {
    return html`<span part="value"
      >${formatParts(splitTime(ms, direction))}</span
    >`;
  }

  /** The segments feature's value; blank while it loads, plain clock if it failed. */
  private renderSegmentsOrClock(
    ms: number,
    direction: WarCountdownDirection,
    mode: string,
  ) {
    if (this.feature('segments'))
      return this.renderFeature('segments', ms, direction, mode);
    void featuresLoading(this)?.then(() => {
      if (this.feature('segments')) return;
      this.hasSegmentsFailed = true;
      this.requestUpdate('hasSegmentsFailed');
    });
    return this.hasSegmentsFailed
      ? this.renderClockText(ms, direction)
      : nothing;
  }
}
