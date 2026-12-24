import { css, html } from 'lit';
import type { WarTextBox } from '../war-text-box.js';
import { count, counterState } from '../text-box-logic.js';
import type { TextBoxInternals } from './internals.js';
import type { TextBoxHost } from '../text-box-host.js';

export const styles = css`
  .counter {
    text-align: end;
    font-variant-numeric: var(
      --war-textbox-counter-font-variant-numeric,
      tabular-nums
    );
  }
  .counter[data-state='warning'] {
    color: var(--war-color-warning, Mark);
  }
  .counter[data-state='over'] {
    color: var(--war-color-danger, Mark);
    font-weight: 600;
  }
`;

/** Length as the counter and the limit see it. */
export function length(host: WarTextBox): number {
  const text = (host as unknown as TextBoxInternals).text;
  return count(
    host.ignoreWhitespace ? text.replace(/\s/g, '') : text,
    host.countMode,
  );
}

export function words(text: string): number {
  return count(text, 'word');
}

export function render(host: WarTextBox, id: string, locale: string) {
  const used = host.length;
  const max = host.countMode === 'word' ? host.maxWords : host.maxLength;
  const state = counterState(used, max);
  const hidden =
    max !== undefined && used < max * host.counterThreshold ? true : false;
  const number = (value: number) =>
    host.localizedCounter
      ? new Intl.NumberFormat(locale).format(value)
      : String(value);
  const text =
    host.counterFormatter?.(used, max) ??
    (max === undefined
      ? number(used)
      : host.counter === 'remaining'
        ? number(max - used)
        : `${number(used)} / ${number(max)}`);
  return html`<div
    id=${`${id}-counter`}
    class="counter"
    part="counter"
    data-state=${state}
    ?hidden=${hidden}
  >
    <bdi>${text}</bdi>
  </div>`;
}

/** Announces the characters left, once typing pauses, when near a limit. */
export function setAnnouncement(
  host: TextBoxHost,
  length: number,
  remaining: number,
  max: number,
): void {
  const state = counterState(length, max);
  if (state === 'ok') {
    host.announcement = '';
    return;
  }
  host.announceTimer = setTimeout(
    () => {
      const locale = host.localize.locale;
      const amount = Math.abs(remaining);
      const one = new Intl.PluralRules(locale).select(amount) === 'one';
      const key =
        remaining < 0
          ? one
            ? 'textBoxOverOne'
            : 'textBoxOverOther'
          : one
            ? 'textBoxRemainingOne'
            : 'textBoxRemainingOther';
      host.announcement = host.localize.message(key, {
        count: new Intl.NumberFormat(locale).format(amount),
      });
    },
    host.testMode ? 0 : host.announceDelay,
  );
}

// Name published in 2.0.0.
export { counterState as state };
