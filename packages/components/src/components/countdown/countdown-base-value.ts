import { html, nothing } from 'lit';

import { splitTime, spokenDuration, formatParts } from './countdown-time.js';
import { enumOr } from '../../base/variants.js';
import type { WarCountdownDirection } from './countdown-types.js';
import { templateNeeds, breakdown, renderTemplate, parseFraction, parseUnits, trimEmpty, pad, unitLabel } from './countdown-display.js';
import { keyed } from 'lit/directives/keyed.js';
import { getCountdownHost } from './countdown-host.js';
import type { CountdownUnit } from './countdown-display.js';
import { CountdownBaseAnnounce } from './countdown-base-announce.js';

/** Shared formatting choices of the unit cells. */
interface CellContext {
  locale: string;
  style: 'short' | 'long' | 'narrow';
  cards: boolean;
  sep: string;
  animate: 'flip' | 'roll' | undefined;
  reduced: boolean | undefined;
}

/** Value templates of the countdown: text, plain clock and unit cells. */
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
    if (template) {
      const need = templateNeeds(template);
      const result = breakdown(ms, direction, need.units, need.fraction);
      return html`<span part="value"
        >${renderTemplate(template, result)}</span
      >`;
    }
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
    return this.renderSegments(ms, direction, mode, fraction);
  }

  /** Segments of the value: one cell per unit, with separators and fraction. */
  private renderSegments(
    ms: number,
    direction: WarCountdownDirection,
    mode: 'clock' | 'units' | 'text',
    fraction: ReturnType<typeof parseFraction>,
  ) {
    const host = getCountdownHost(this);
    const locale = host.i18n.locale;
    const units = parseUnits(
      host.units ?? (mode === 'clock' ? 'h,m,s' : undefined),
    );
    const withDays =
      mode === 'clock' && host.units === undefined && ms >= 86_400_000
        ? parseUnits('d,h,m,s')
        : units;
    let cells = breakdown(ms, direction, withDays, fraction);
    const visible =
      host.hideEmpty || host.compact ? trimEmpty(cells.cells) : cells.cells;
    cells = { ...cells, cells: visible };
    const style = enumOr(
      host.labelStyle,
      ['short', 'long', 'narrow'] as const,
      'short',
    );
    const cards = host.layout === 'cards';
    const sep = host.separator.slice(0, 3);
    const animate = enumOr(
      host.digitAnimation,
      ['flip', 'roll'] as const,
      undefined,
    );
    const reduced =
      host.motion === 'reduce' ||
      (host.motion !== 'full' &&
        this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        )?.matches);
    const context = { locale, style, cards, sep, animate, reduced };
    return html`<span part="value" data-compact=${host.compact ? '' : nothing}
      >${visible.map((cell, index) =>
        this.renderCell(cell, index, visible.length, context),
      )}${
        cells.fraction
          ? html`<span part="fraction"
              ><span aria-hidden="true">.</span>${cells.fraction}</span
            >`
          : nothing
      }</span
    >`;
  }

  /** One unit cell: digits, optional unit label and separator. */
  private renderCell(
    cell: { value: number; unit: CountdownUnit },
    index: number,
    count: number,
    context: CellContext,
  ) {
    const host = getCountdownHost(this);
    const { locale, style, cards, sep, animate, reduced } = context;
    const text = pad(cell.value, cell.unit, !host.compact || index > 0);
    const digits = html`<span
      part="digits"
      class=${animate && !reduced ? `anim ${animate}` : ''}
      >${animate ? keyed(text, html`<span class="digit">${text}</span>`) : text}</span
    >`;
    return html`${index > 0 && !cards ? html`<span part="separator" aria-hidden="true">${sep}</span>` : nothing}<span
        part="unit"
        role="group"
        aria-label=${`${host.t('countdownSegment', {
          value: cell.value,
          unit: unitLabel(locale, cell.unit, 'long', cell.value),
        })}, ${host.t('countdownPosition', {
          position: index + 1,
          size: count,
        })}`}
        data-unit=${cell.unit}
        >${digits}${
          host.labels || cards
            ? html`<span part="unit-label"
                >${unitLabel(locale, cell.unit, style, cell.value)}</span
              >`
            : nothing
        }</span
      >`;
  }
}
