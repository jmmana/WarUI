/**
 * Delta (loaded when `delta`, `previous` or `positive-direction` is set): the
 * change against the earlier period, told by icon and text, never colour alone.
 */
import { lookupMessage } from '../../../base/messages.js';
import { css, html, nothing, type TemplateResult } from 'lit';
import { renderSvgPath } from '../../../functions/icon/render-svg-path.js';
import { toNumber } from '../../chart-kit/chart-fields.js';
import {
  formatStatNumber,
  getStatLocale,
  type StatFormatHost,
} from '../stat-format.js';

export const styles = css`
  [part~='delta'] {
    display: flex;
    align-items: flex-start;
    gap: 0.25rem;
    font-size: 0.875rem;
  }
  [part~='delta'] svg {
    flex: none;
    inline-size: 1rem;
    block-size: 1rem;
    margin-block-start: 0.125rem;
  }
  [data-tone='good'] {
    color: var(
      --war-stat-good-color,
      var(--war-color-success, var(--war-color-on-surface, inherit))
    );
  }
  [data-tone='bad'] {
    color: var(
      --war-stat-bad-color,
      var(--war-color-danger, var(--war-color-on-surface, inherit))
    );
  }
`;

const ARROWS = {
  up: 'M7 17 17 7M8 7h9v9',
  down: 'M7 7l10 10M17 8v9H8',
  flat: 'M5 12h14',
};

export interface StatDeltaHost extends StatFormatHost {
  value: unknown;
  delta: number | null | undefined;
  previous: unknown;
  positiveDirection: 'up' | 'down';
}

interface StatChange {
  direction: keyof typeof ARROWS;
  /** Size of the change as a ratio; `null` when the earlier value is zero. */
  ratio: number | null;
}

/** The change from `delta`, or else from `value` and `previous`. */
export function computeStatChange(host: StatDeltaHost): StatChange | null {
  const given = toNumber(host.delta);
  let difference = given;
  let ratio = given === null ? null : Math.abs(given);
  if (given === null) {
    const current = toNumber(host.value);
    const previous = toNumber(host.previous);
    if (current === null || previous === null) return null;
    difference = current - previous;
    ratio = previous === 0 ? null : Math.abs(difference / previous);
  }
  const direction =
    difference! > 0 ? 'up' : difference! < 0 ? 'down' : 'flat';
  return { direction, ratio: direction === 'flat' ? 0 : ratio };
}

/** Whether the change is good, bad or neither for this measure. */
function resolveTone(host: StatDeltaHost, change: StatChange): string {
  if (change.direction === 'flat') return 'neutral';
  const wanted = host.positiveDirection === 'down' ? 'down' : 'up';
  return change.direction === wanted ? 'good' : 'bad';
}

/** Renders the delta row. */
export function render(host: StatDeltaHost): TemplateResult | typeof nothing {
  const change = computeStatChange(host);
  if (!change) return nothing;
  const locale = getStatLocale(host);
  const key = { up: 'statUp', down: 'statDown', flat: 'statFlat' } as const;
  const amount =
    change.ratio === null
      ? ''
      : formatStatNumber(host, change.ratio, 'delta');
  const text = lookupMessage(key[change.direction], locale, {
    change: amount,
  }).trim();
  const tone = resolveTone(host, change);
  return html`<div
    part="delta delta-${tone}"
    data-tone=${tone}
    data-direction=${change.direction}
  >
    ${renderSvgPath(ARROWS[change.direction])}
    <span>${text} ${lookupMessage('statPeriod', locale)}</span>
  </div>`;
}
