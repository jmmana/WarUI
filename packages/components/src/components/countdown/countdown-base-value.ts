import { html } from 'lit';

import { splitTime, spokenDuration, formatParts } from './countdown-time.js';
import { enumOr } from '../../base/variants.js';
import type { WarCountdownDirection } from './countdown-types.js';
import { parseFraction } from './countdown-display.js';
import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseAnnounce } from './countdown-base-announce.js';

/** Value templates of the countdown: text and plain clock; unit cells and custom templates are in the
 * segments feature. */
export abstract class CountdownBaseValue extends CountdownBaseAnnounce {
  /** Render value, run by the default mount. @exception default-path */
  protected renderValue(ms: number, direction: WarCountdownDirection) {
    const host = getCountdownHost(this);
    const template = (host.template ?? '').trim();
    const mode = enumOr(
      host.format,
      ['clock', 'units', 'text'] as const,
      'clock',
    );
    const locale = host.i18n.locale;
    if (template)
      return this.renderFeature('segments', ms, direction, mode);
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
    if (plain)
      return html`<span part="value"
        >${formatParts(splitTime(ms, direction))}</span
      >`;
    return this.renderFeature('segments', ms, direction, mode);
  }
}
