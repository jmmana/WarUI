import type { ButtonGroupHost } from './button-group-host.js';
import {
  formatButtonGroupDate,
  normalizeNumericInput,
  formatButtonGroupPercent,
  formatButtonGroupQuantity,
  formatButtonGroupNumber,
  abbreviateButtonLabel,
  toPseudoLocale,
} from './button-group-i18n.js';
import { joinDescription, opensNewTab } from './group-behaviour.js';
import {
  BADGE_STYLE,
  BADGE_PLACE,
  SR_ONLY,
  LIGHT_CSP_CSS,
} from './button-group-constants.js';
import { installButtonGroupThemeSheet } from './button-group-theming.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { WarButtonGroup } from './war-button-group.js';
import { formatBadge } from './button-group-button-lookup.js';
import { applyMark } from './button-group-overflow-fit.js';
import { getTRaw } from './button-group-locale-formatting.js';
import { isLink } from './button-group-value-queries.js';
import { ownText } from './button-group-slot-content.js';

/** Executes formatButtonContent for WarButtonGroup. */
export function formatButtonContent(
  host: ButtonGroupHost,
  button: HTMLElement,
  unitDisplay: 'short' | 'long' | 'narrow' = 'short',
): string | undefined {
  const dateRaw =
    button.getAttribute('data-relative-date') ??
    button.getAttribute('data-date');
  if (dateRaw !== null) return formatButtonDateContent(host, button, dateRaw);
  const amountRaw = button.getAttribute('data-amount');
  const percentRaw = button.getAttribute('data-percent');
  const numberRaw = button.getAttribute('data-number');
  const rawCurrency = button.getAttribute('data-currency');
  const rawUnit = button.getAttribute('data-unit');
  const btnCurrency =
    rawCurrency ?? (rawUnit !== null ? undefined : host.currency);
  const btnUnit = rawUnit ?? (rawCurrency !== null ? undefined : host.unit);
  if (percentRaw !== null) return formatButtonPercentContent(host, percentRaw);
  if (amountRaw !== null || (numberRaw !== null && (btnCurrency || btnUnit))) {
    const amount = normalizeNumericInput(amountRaw ?? numberRaw);
    return amount === undefined
      ? undefined
      : formatButtonGroupQuantity(amount, {
          locale: host.effectiveLocale,
          currency: btnCurrency,
          unit: btnUnit,
          unitSystem: host.unitSystem,
          unitDisplay,
          numberingSystem: host.numberingSystem,
          numberFormat: host.numberFormat,
        });
  }
  if (numberRaw !== null) return formatButtonPlainNumber(host, numberRaw);
  return undefined;
}
/** Formats the date or relative date carried by a button attribute. */
function formatButtonDateContent(host: ButtonGroupHost, button: HTMLElement, dateRaw: string): string | undefined {
  return formatButtonGroupDate(dateRaw, {
    locale: host.effectiveLocale,
    dateFormat: host.dateFormat,
    calendar: host.calendar,
    timeZone: host.timeZone,
    numberingSystem: host.numberingSystem,
    relative: button.hasAttribute('data-relative-date'),
  });
}
/** Formats the percent value carried by a button attribute. */
function formatButtonPercentContent(host: ButtonGroupHost, percentRaw: string): string | undefined {
  const ratio = normalizeNumericInput(percentRaw);
  return ratio === undefined
    ? undefined
    : formatButtonGroupPercent(ratio, {
        locale: host.effectiveLocale,
        numberingSystem: host.numberingSystem,
        numberFormat: host.numberFormat,
      });
}
/** Formats the plain number carried by a button attribute. */
function formatButtonPlainNumber(host: ButtonGroupHost, numberRaw: string): string | undefined {
  const num = normalizeNumericInput(numberRaw);
  return num === undefined
    ? undefined
    : formatButtonGroupNumber(num, {
        locale: host.effectiveLocale,
        numberFormat: host.numberFormat,
        numberingSystem: host.numberingSystem,
      });
}
/** Executes applyRestoreButtonText for WarButtonGroup. */
export function applyRestoreButtonText(
  host: ButtonGroupHost,
  button: HTMLElement,
): void {
  const display = button.querySelector(':scope > [data-war-group-display]');
  if (display) {
    const original = host.originalText.get(button);
    display.remove();
    if (original !== undefined) {
      button.prepend(button.ownerDocument.createTextNode(original));
    }
    host.originalText.delete(button);
  }
  const originalLabel = host.originalLabelAttr.get(button);
  if (originalLabel !== undefined) {
    button.setAttribute('label', originalLabel);
    host.originalLabelAttr.delete(button);
  }
}
/** Executes computeDescribeButton for WarButtonGroup. */
export function computeDescribeButton(
  host: ButtonGroupHost,
  button: HTMLElement,
): string | undefined {
  const badge = formatBadge(host, button);
  const note = button.getAttribute('badge-label')?.trim();
  const spokenFormatted = formatButtonContent(host, button, 'long');
  const fullLabel =
    host.abbreviate && host.abbreviate > 0 ? host.text(button) : undefined;
  return joinDescription([
    button.getAttribute('tooltip')?.slice(0, 500) ?? fullLabel,
    spokenFormatted,
    badge ? (note ? `${badge} ${note}` : badge) : undefined,
  ]);
}
/** Executes syncContent for WarButtonGroup. */
export function syncContent(host: ButtonGroupHost, button: HTMLElement): void {
  const doc = button.ownerDocument;
  const text = formatBadge(host, button);
  let badge = button.querySelector<HTMLElement>(
    ':scope > [data-war-group-badge]',
  );
  if (text === undefined) badge?.remove();
  else {
    if (!badge) {
      badge = doc.createElement('span');
      badge.setAttribute('data-war-group-badge', '');
      badge.setAttribute('slot', 'end');
      badge.setAttribute('aria-hidden', 'true');
      button.append(badge);
    }
    if (badge.textContent !== text) badge.textContent = text;
    badge.setAttribute('data-war-group-badge-place', host.badgePosition);
    if (host.nonce) {
      badge.removeAttribute('style');
    } else {
      const style = BADGE_STYLE + (BADGE_PLACE[host.badgePosition] ?? '');
      if (badge.getAttribute('style') !== style)
        badge.setAttribute('style', style);
    }
  }
  computeFormatted(host, button, text, doc);
}

/** Computes formatted for syncContent. */
function computeFormatted(host: ButtonGroupHost, button: HTMLElement, text: string | undefined, doc: Document) {
  applyMark(host, 
    button,
    'data-war-group-badge-corner',
    text !== undefined && host.badgePosition !== 'end'
  );

  const formatted = formatButtonContent(host, button);
  let formattedEl = button.querySelector<HTMLElement>(
    ':scope > [data-war-group-formatted]'
  );
  if (formatted === undefined) {
    formattedEl?.remove();
  } else {
    if (!formattedEl) {
      formattedEl = doc.createElement('span');
      formattedEl.setAttribute('data-war-group-formatted', '');
      button.append(formattedEl);
    }
    const hasOwn = (host.originalText.get(button) ?? ownText(host, button)) !== '';
    if (hasOwn) {
      formattedEl.setAttribute('slot', 'end');
      formattedEl.setAttribute(
        'style',
        'margin-inline-start:var(--war-space-xs);'
      );
    } else {
      formattedEl.removeAttribute('slot');
      formattedEl.removeAttribute('style');
    }
    if (formattedEl.textContent !== formatted)
      formattedEl.textContent = formatted;
  }

  computeNeedTransform(host, button, doc, text, formatted);
}

/** Computes need transform for syncContent. */
function computeNeedTransform(host: ButtonGroupHost, button: HTMLElement, doc: Document, text: string | undefined, formatted: string | undefined) {
  const needTransform = host.pseudoLocale || (host.abbreviate !== undefined && host.abbreviate > 0);
  let hint = computeHint(needTransform, host, button, doc);
  if (isLink(host, button) && opensNewTab(button.getAttribute('target'))) {
    if (!hint) {
      hint = doc.createElement('span');
      hint.setAttribute('data-war-group-newtab', '');
      if (!host.nonce) hint.setAttribute('style', SR_ONLY);
      button.append(hint);
    } else if (host.nonce) {
      hint.removeAttribute('style');
    }
    const note = ` (${getTRaw(host, 'opensNewTab')})`;
    if (hint.textContent !== note) hint.textContent = note;
  } else hint?.remove();
  if (host.nonce && !host.cspLightDisposer && (text !== undefined || hint)) {
    const root = host.getRootNode();
    const target: Document | ShadowRoot = root instanceof ShadowRoot || root instanceof Document ? root : doc;
    host.cspLightDisposer = installButtonGroupThemeSheet(LIGHT_CSP_CSS, {
      target,
      nonce: host.nonce,
      id: 'light',
    });
  }
  if (!host.warned.has(button) &&
    !button.getAttribute('label')?.trim() &&
    !button.getAttribute('aria-label') &&
    ownText(host, button) === '' &&
    !host.originalText.has(button) &&
    !formatted &&
    !button.querySelector(
      ':scope > [alt], :scope > [aria-label], :scope > [title]'
    )) {
    host.warned.add(button);
    devWarn(
      'war-button-group',
      'a button has no accessible name: add text, label or aria-label.',
      (host.constructor as unknown as typeof WarButtonGroup).development ||
      isDevMode()
    );
  }
}

/** Computes hint for syncContent. */
function computeHint(needTransform: boolean, host: ButtonGroupHost, button: HTMLElement, doc: Document) {
  if (!needTransform) {
    applyRestoreButtonText(host, button);
  } else {
    const transform = (raw: string): string => {
      const abbr = host.abbreviate && host.abbreviate > 0
        ? abbreviateButtonLabel(raw, host.abbreviate, host.effectiveLocale)
        : raw;
      return host.pseudoLocale ? toPseudoLocale(abbr) : abbr;
    };
    const labelAttr = host.originalLabelAttr.get(button) ??
      button.getAttribute('label')?.trim();
    const rawText = host.originalText.get(button) ?? ownText(host, button);
    if (rawText !== '') {
      if (!host.originalText.has(button)) {
        host.originalText.set(button, rawText);
        for (const node of [...button.childNodes]) {
          if (node.nodeType === Node.TEXT_NODE) node.remove();
        }
      }
      let display = button.querySelector<HTMLElement>(
        ':scope > [data-war-group-display]'
      );
      if (!display) {
        display = doc.createElement('span');
        display.setAttribute('data-war-group-display', '');
        button.prepend(display);
      }
      const shown = transform(host.originalText.get(button) ?? rawText);
      if (display.textContent !== shown) display.textContent = shown;
    } else if (labelAttr) {
      if (!host.originalLabelAttr.has(button)) {
        host.originalLabelAttr.set(button, labelAttr);
      }
      const shown = transform(labelAttr);
      if (button.getAttribute('label') !== shown)
        button.setAttribute('label', shown);
    }
  }

  return button.querySelector<HTMLElement>(
    ':scope > [data-war-group-newtab]'
  );
}
