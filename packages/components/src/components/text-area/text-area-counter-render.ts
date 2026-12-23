import {
  normalizeCountMode,
  normalizeNonNegativeLimit,
  estimateReadingTime,
} from './text-area-helpers.js';
import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import { nothing, html, type TemplateResult } from 'lit';
import { normalizeColorScale } from './text-area-theming-helpers.js';
import { getTestIdAttr } from './text-area-diagnostics.js';
import {
  getMessage,
  handlePseudoDisplay,
  handleTVisual,
} from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Count rule label for the text area. */
export function handleCountRuleLabel(host: WarTextAreaHost): string {
  const mode = normalizeCountMode(host.countMode);
  if (mode === 'codepoint')
    return getMessage(host, 'textAreaCountRuleCodepoint');
  if (mode === 'utf16') return getMessage(host, 'textAreaCountRuleUtf16');
  if (mode === 'byte') return getMessage(host, 'textAreaCountRuleByte');
  return getMessage(host, 'textAreaCountRuleGrapheme');
}

/** Render counter for the text area. */
export function renderCounter( host: WarTextAreaHost, snapshot: ValidationSnapshot, showCountOverride?: boolean, ): typeof nothing | TemplateResult<1> {
  const showCount = showCountOverride ?? host.showCount;
  const hasCounter =
    showCount || host.showWords || host.showLines ||
    Boolean(host.messageFormat);
  if (!hasCounter) return nothing;

  const parts: string[] = [];
  const a11yParts: string[] = [];
  const minLen = normalizeNonNegativeLimit(host.minLength);
appendMessageFormatParts(host, snapshot, showCount, parts, a11yParts, minLen);
appendWordAndLineParts(host, snapshot, parts, a11yParts);
return renderCounterMarkup(host, snapshot, showCount, a11yParts, parts);

}

/** Append message format parts for renderCounter. */
function appendMessageFormatParts(host: WarTextAreaHost, snapshot: ValidationSnapshot, showCount: boolean, parts: string[], a11yParts: string[], minLen: number | undefined): void {

  if (host.messageFormat) {
    const formatted = host.formatMessageTemplate(host.messageFormat, {
      count: snapshot.charCount,
    });
    if (formatted) {
      parts.push(handlePseudoDisplay(host, formatted));
      a11yParts.push(formatted);
    }
  } else if (showCount && (host.currency.trim() || host.unit.trim())) {
    const hasLimit = snapshot.activeLimit !== undefined;
    const visualText = hasLimit
      ? `${host.formatQuantity(snapshot.charCount)} / ${host.formatQuantity(snapshot.activeLimit!)}`
      : host.formatQuantity(snapshot.charCount);
    const spokenText = hasLimit
      ? `${host.formatQuantity(snapshot.charCount, { unitDisplay: 'long', currencyDisplay: 'name' })} / ${host.formatQuantity(snapshot.activeLimit!, { unitDisplay: 'long', currencyDisplay: 'name' })}`
      : host.formatQuantity(snapshot.charCount, {
          unitDisplay: 'long',
          currencyDisplay: 'name',
        });
    parts.push(handlePseudoDisplay(host, visualText));
    a11yParts.push(spokenText);
  } else if (showCount) {
    if (snapshot.activeLimit !== undefined) {
      const vals = { count: snapshot.charCount, max: snapshot.activeLimit };
      parts.push(handleTVisual(host, 'textAreaCountLimit', vals));
      a11yParts.push(getMessage(host, 'textAreaCountLimit', vals));
    } else if (minLen !== undefined && minLen > 0) {
      const vals = { count: snapshot.charCount, min: minLen };
      parts.push(handleTVisual(host, 'textAreaCountMinimum', vals));
      a11yParts.push(getMessage(host, 'textAreaCountMinimum', vals));
    } else {
      const vals = { count: snapshot.charCount };
      parts.push(handleTVisual(host, 'textAreaCount', vals));
      a11yParts.push(getMessage(host, 'textAreaCount', vals));
    }
  }
}

/** Append word and line parts for renderCounter. */
function appendWordAndLineParts(host: WarTextAreaHost, snapshot: ValidationSnapshot, parts: string[], a11yParts: string[]): void {

  if (host.showWords) {
    parts.push( handleTVisual(host, 'textAreaWordsCount', { count: snapshot.wordCount }),
    );
    a11yParts.push( getMessage(host, 'textAreaWordsCount', { count: snapshot.wordCount }),
    );
    const reading = estimateReadingTime(snapshot.wordCount);
    if (reading.bucket === 'zero') {
      parts.push(handleTVisual(host, 'textAreaReadingTimeZero'));
      a11yParts.push(getMessage(host, 'textAreaReadingTimeZero'));
    } else if (reading.bucket === 'under-one') {
      parts.push(handleTVisual(host, 'textAreaReadingTimeUnderMinute'));
      a11yParts.push(getMessage(host, 'textAreaReadingTimeUnderMinute'));
    } else {
      parts.push( handleTVisual(host, 'textAreaReadingTimeMinutes', {
          minutes: reading.minutes,
        }),
      );
      a11yParts.push( getMessage(host, 'textAreaReadingTimeMinutes', { minutes: reading.minutes, }),
      );
    }
  }

  if (host.showLines) {
    parts.push( handleTVisual(host, 'textAreaLinesCount', { count: snapshot.lineCount }),
    );
    a11yParts.push( getMessage(host, 'textAreaLinesCount', { count: snapshot.lineCount }),
    );
  }
}

/** Render counter markup for renderCounter. */
function renderCounterMarkup(host: WarTextAreaHost, snapshot: ValidationSnapshot, showCount: boolean, a11yParts: string[], parts: string[]): typeof nothing | TemplateResult<1> {

  const counterTone =
    snapshot.overSoftLimit || snapshot.atHardLimit
      ? 'danger'
      : snapshot.nearLimit
        ? 'warning'
        : '';
  const ruleNote = showCount ? handleCountRuleLabel(host) : '';
  const accessibleSummary = [a11yParts.join(' · '), ruleNote]
    .filter(Boolean)
    .join('. ');

  const showPaletteMeter =
    snapshot.activeLimit !== undefined &&
    (Boolean(host.palette) || normalizeColorScale(host.colorScale) !== 'auto');
  const meterTone =
    snapshot.overSoftLimit || snapshot.atHardLimit
      ? 'over'
      : snapshot.nearLimit
        ? 'near'
        : 'ok';
  const meterSymbol =
    meterTone === 'over' ? '■' : meterTone === 'near' ? '▲' : '●';
  const meterText =
    meterTone === 'over'
      ? handleTVisual(host, 'textAreaLimitOverShort')
      : meterTone === 'near'
        ? handleTVisual(host, 'textAreaLimitNearShort')
        : handleTVisual(host, 'textAreaLimitWithin', {
            count: snapshot.charCount,
            max: snapshot.activeLimit ?? 0,
          });

  return html`<div
      part="counter"
      data-testid=${getTestIdAttr(host, 'counter')}
      id=${host.counterId}
      class=${['counter', counterTone].filter(Boolean).join(' ')}
      title=${ruleNote || nothing}
      aria-label=${accessibleSummary}
    >
      ${renderLimitMeter(showPaletteMeter, meterTone, meterSymbol, meterText)}
      <span>${parts[0] ?? ''}</span>${renderCounterDetailExtra(parts)}
    </div>`;
}


/** Render the counter detail extra section. */
function renderCounterDetailExtra(parts: string[]): TemplateResult<1> | typeof nothing {
  return parts.length > 1
        ? html`<span class="counter-detail-extra">${` · ${parts.slice(1).join(' · ')}`}</span>`
        : nothing;
}


/** Render the limit meter section. */
function renderLimitMeter(showPaletteMeter: boolean, meterTone: "over" | "near" | "ok", meterSymbol: "■" | "▲" | "●", meterText: string): TemplateResult<1> | typeof nothing {
  return showPaletteMeter
        ? html`<span
          part="limit-meter"
          class=${`limit-meter limit-${meterTone}`}
          data-limit-state=${meterTone}
          ><span class="limit-swatch" aria-hidden="true"></span
          ><span aria-hidden="true">${meterSymbol}</span
          ><span>${meterText}</span></span
        >`
        : nothing;
}

