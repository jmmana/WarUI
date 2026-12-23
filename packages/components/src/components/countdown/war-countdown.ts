import { type CSSResultGroup, type PropertyValues } from 'lit';
import { countdownStyles } from './countdown-styles.js';

import { defineWarElement } from '../../base/registration.js';

import { WarElement } from '../../base/war-element.js';

import { en as countdownEnglish } from '@warlockcode/warui-core/i18n/messages/countdown';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import './countdown-types.js';

registerMessages('countdown', 'en', countdownEnglish);

export type {
  WarCountdownRepeat,
  WarCountdownTargetValue,
  WarCountdownWorkCalendar,
} from './countdown-time.js';

import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseTargetProperties } from './countdown-base-target-properties.js';

/**
 * Countdown or count-up timer driven by an injectable clock.
 * @tag war-countdown
 * @attr {string} target - Date and time to count to: ISO string (read in `time-zone` when it has no offset), timestamp in ms. The property also accepts a `Date`.
 * @attr {string} duration - Span to count down from after `start()`: milliseconds or a value such as `5m`, `90s`, `2h`.
 * @attr {string} direction - (property `countDirection`) `down` (default) or `up` (elapsed time since `target` or `start()`).
 * @attr {string} time-zone - IANA zone used to read a target without an offset. Unknown zones fall back to the system zone.
 * @attr {string} server-time - Server timestamp or ISO value captured against the local clock when set; the difference is applied as a live offset. Must be supplied by the app.
 * @attr {string} offset - Extra correction in ms (negative allowed) added to the clock.
 * @attr {string} repeat - Restart toward the next occurrence of the target: `daily | weekly | monthly | month-end | yearly`.
 * @attr {string} announce-at - Seconds, comma separated, at which a polite announcement is made (for example `3600,600,60,10,0`). Empty by default: nothing is announced.
 * @attr {string} interval - Tick interval in ms (default 1000).
 * @attr {string} now - Manual clock in ms; when set the real time is ignored and the host drives time.
 * @attr {boolean} autostart - Start a duration or stopwatch when connected.
 * @attr {string} label - Accessible name of the timer.
 * @fires {CustomEvent<{remaining:number,elapsed:number,state:string}>} war-tick - After every update of the value.
 * @fires {CustomEvent<{target:number|undefined}>} war-finish - The countdown reached zero.
 * @fires {CustomEvent<{state:string,previous:string}>} war-state-change - State changed.
 * @fires {CustomEvent<{ms:number,remaining:number}>} war-add - Time was added or removed with `add()`.
 * @fires {CustomEvent<{index:number,target:number}>} war-target-change - The active entry of `targets` changed.
 * @csspart base - Timer element.
 * @csspart value - Formatted time.
 * @csspart announcement - Visually hidden polite live region.
 * @cssprop --war-countdown-foreground - Text colour.
 * @cssprop --war-countdown-font-size - Font size of the value.
 */
export class WarCountdown extends CountdownBaseTargetProperties {
  /** Loaded when one of their properties is set; `countdown/full` loads all. */
  static override features = defineFeatures({
    segments: {
      props: {
        format: 'clock',
        compact: false,
        labels: false,
        hideEmpty: false,
        fraction: 0,
        template: undefined,
        digitAnimation: 'none',
        layout: 'inline',
        units: undefined,
        separator: ':',
      },
      load: () => import('./features/segments.js'),
    },
    persist: {
      props: {
        persistKey: undefined,
        persistStorage: 'local',
        syncKey: undefined,
      },
      load: () => import('./features/persist.js'),
    },
  });

  static override styles: CSSResultGroup = [WarElement.styles, countdownStyles];

  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getCountdownHost(this);
    super.connectedCallback();
    this.bindVisibility();
    this.bindActivityReset();
    this.bindKeyboard();
    this.bindFocusHint();
    this.bindSync();
    if (this.hasUpdated) {
      host.captureServerOffset();
      host.refresh();
    }
  }

  /** Makes the host focusable while keyboard control is enabled. */
  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('keys')) {
      if (this.keys) this.setAttribute('tabindex', '0');
      else if (this.getAttribute('tabindex') === '0')
        this.removeAttribute('tabindex');
    }
  }

  /** Recomputes the clock state when a property other than the announcement changed. */
  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getCountdownHost(this);
    const keys = [...changed.keys()].filter((key) => key !== 'announcement');
    if (this.hasUpdated && !keys.length) return;
    if (
      this.hasUpdated &&
      ['target', 'duration', 'targets', 'countDirection'].some((key) =>
        changed.has(key as never),
      )
    )
      host.clearRun();
    if (this.hasUpdated && changed.has('syncKey'))
      this.feature<typeof import('./features/persist.js')>('persist')?.openSync(
        this,
      );
    host.syncPersist();
    if (this.hasUpdated && (changed.has('startAt') || changed.has('startWhen')))
      host.scheduleStart();
    if (changed.has('serverTime') || changed.has('now'))
      host.captureServerOffset();
    if (this.autostart && host.needsStart()) host.begin();
    host.evaluate();
    host.settle();
  }
}

defineWarElement('countdown', WarCountdown);

declare global {
  interface HTMLElementTagNameMap {
    'war-countdown': WarCountdown;
  }
}

export { type WarCountdownState, type WarCountdownDirection, type WarCountdownClock, type WarCountdownTickDetail, type WarCountdownStateDetail, type WarCountdownAddDetail, type WarCountdownTargetDetail } from './countdown-types.js';
