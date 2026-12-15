import type { WarTextBox } from '../war-text-box.js';
import { applyMask, maskPlaceholder } from '../text-box-logic.js';
import {
  dateOrder,
  filterNumber,
  formatIban,
  formatNumber,
  isoDate,
  parseNumber,
  pickMask,
  validIban,
  westernDigits,
} from '../text-box-extras.js';
import type { TextBoxInternals } from './internals.js';

const text = (host: WarTextBox) => (host as unknown as TextBoxInternals).text;

function masked(host: WarTextBox, value: string) {
  const mask = host.masks ? pickMask(value, host.masks) : host.mask;
  return applyMask(value, mask, { tokens: host.maskTokens });
}

/** Placeholder derived from the mask. */
export function hint(host: WarTextBox): string {
  return maskPlaceholder(host.mask, 0, '_', host.maskTokens);
}

export interface TextBoxShaped {
  next: string;
  caret?: number;
  rejected?: number;
  /** A pattern mask formatted the text; the caller stops there. */
  masked?: boolean;
}

/** Number, IBAN, date and pattern masks over the typed text. */
export function shape(
  host: WarTextBox,
  input: HTMLInputElement,
  next: string,
  typed: string,
  locale: string,
): TextBoxShaped {
  const before = typed.slice(0, input.selectionStart ?? typed.length);
  if (host.maskType === 'number') next = filterNumber(next, locale);
  if (host.maskType === 'iban') next = formatIban(next);
  const mask =
    host.maskType === 'date'
      ? dateOrder(locale).mask
      : host.masks
        ? pickMask(next, host.masks)
        : host.mask;
  if (!mask)
    return {
      next,
      // Keeps the caret after the same typed character, past new spaces.
      caret: host.maskType === 'iban' ? formatIban(before).length : undefined,
    };
  const raw = Array.from(
    applyMask(before, mask, { tokens: host.maskTokens }).raw,
  ).length;
  const result = applyMask(westernDigits(next), mask, {
    caretRaw: raw,
    tokens: host.maskTokens,
  });
  return {
    next: result.display,
    caret: result.caret,
    rejected: result.rejected,
    masked: true,
  };
}

/** Text without the mask literals. */
export function raw(host: WarTextBox, locale: string): string {
  const value = text(host);
  if (host.maskType === 'number') return parseNumber(value, locale);
  if (host.maskType === 'date') return isoDate(value, locale);
  if (host.maskType === 'iban') return value.replace(/\s/g, '');
  return host.mask ? masked(host, value).raw : value;
}

/** Every slot of the mask is filled. */
export function complete(host: WarTextBox, locale: string): boolean {
  const value = text(host);
  if (!value) return true;
  if (host.maskType === 'iban') return validIban(value);
  if (host.maskType === 'date') return Boolean(isoDate(value, locale));
  return (!host.mask && !host.masks) || masked(host, value).complete;
}

/** The editable form of the text on focus, if it differs. */
export function focusText(
  host: WarTextBox,
  locale: string,
): string | undefined {
  const value = text(host);
  return (
    host.parseOnFocus?.(value) ??
    (host.maskType === 'number' && value
      ? parseNumber(value, locale).replace(
          '.',
          formatNumber('0.5', locale).charAt(1),
        )
      : undefined)
  );
}

/** The display form of the text on blur, if any. */
export function blurText(
  host: WarTextBox,
  locale: string,
): string | undefined {
  if (host.formatOnBlur) return host.formatOnBlur(text(host));
  if (host.maskType === 'number')
    return formatNumber(parseNumber(text(host), locale), locale);
  return undefined;
}
