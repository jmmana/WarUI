/** Excel number format codes and the formats a cell can have, both ways. */
import { isDateFormat } from '../../grid/xlsx-import.js';
import type { WarCellStyle, WarNumberFormat } from '../model.js';

export type FormatStyle = Pick<
  WarCellStyle,
  'format' | 'decimals' | 'currency'
>;

export interface ReadFormat {
  readonly style: FormatStyle;
  /** True when saving would not give the same code back. */
  readonly lossy: boolean;
}

/** The format code a cell style is written with, if it needs one. */
export function formatCodeOf(s: WarCellStyle): string | undefined {
  const format = s.format ?? 'general';
  const digits = s.decimals ?? (format === 'percent' ? 0 : 2);
  const tail = digits > 0 ? `.${'0'.repeat(Math.min(digits, 15))}` : '';
  if (format === 'date') return 'yyyy-mm-dd';
  if (format === 'text') return '@';
  if (format === 'percent') return `0${tail}%`;
  if (format === 'currency')
    return `"${(s.currency ?? '$').replaceAll('"', '')}" #,##0${tail}`;
  if (format === 'number') return `#,##0${tail}`;
  return s.decimals === undefined ? undefined : `0${tail}`;
}

const BUILT_IN: Readonly<Record<number, string>> = {
  1: '0',
  2: '0.00',
  3: '#,##0',
  4: '#,##0.00',
  5: '"$"#,##0',
  6: '"$"#,##0',
  7: '"$"#,##0.00',
  8: '"$"#,##0.00',
  9: '0%',
  10: '0.00%',
  11: '0.00E+00',
  12: '# ?/?',
  13: '# ??/??',
  14: 'yyyy-mm-dd',
  15: 'd-mmm-yy',
  16: 'd-mmm',
  17: 'mmm-yy',
  18: 'h:mm AM/PM',
  19: 'h:mm:ss AM/PM',
  20: 'h:mm',
  21: 'h:mm:ss',
  22: 'm/d/yy h:mm',
  37: '#,##0;(#,##0)',
  38: '#,##0;[Red](#,##0)',
  39: '#,##0.00;(#,##0.00)',
  40: '#,##0.00;[Red](#,##0.00)',
  44: '_("$"* #,##0.00_)',
  45: 'mm:ss',
  46: '[h]:mm:ss',
  47: 'mmss.0',
  49: '@',
};

const SYMBOLS: Readonly<Record<string, string | undefined>> = {
  $: undefined,
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'JPY',
};

const CURRENCY = String.raw`(?:"([^"]*)"|\[\$([^\-\]]*)(?:-[0-9A-Fa-f]+)?\]|\\?([$€£¥]))`;
const prefixed = new RegExp(String.raw`^${CURRENCY}(?:\\? )?#,##0(\.0+)?$`);
const suffixed = new RegExp(String.raw`^#,##0(\.0+)?(?:\\? )?${CURRENCY}$`);

const withDecimals = (
  format: WarNumberFormat,
  tail: string | undefined,
  currency?: string,
): FormatStyle => {
  const decimals = tail ? tail.length - 1 : 0;
  const usual = format === 'percent' ? 0 : 2;
  return {
    format,
    ...(decimals !== usual && { decimals }),
    ...(currency !== undefined && { currency }),
  };
};

function currencyFormat(code: string): ReadFormat | undefined {
  const front = prefixed.exec(code);
  const back = front ? null : suffixed.exec(code);
  if (!front && !back) return undefined;
  const parts = front ? front.slice(1, 4) : back!.slice(2, 5);
  const tail = front ? front[4] : back![1];
  const text = parts.find((p) => p !== undefined) ?? '';
  const known = text in SYMBOLS || /^[A-Z]{3}$/.test(text);
  const currency = text in SYMBOLS ? SYMBOLS[text] : text;
  return {
    style: withDecimals('currency', tail, known ? currency : undefined),
    lossy: !known || !!back,
  };
}

/** Codes this component cannot show exactly: the closest format is kept. */
function closest(code: string): ReadFormat {
  const tail = /\.(0+)/.exec(code)?.[0];
  if (code.includes('%'))
    return { style: withDecimals('percent', tail), lossy: true };
  if (/[$€£¥]|\[\$/.test(code))
    return { style: withDecimals('currency', tail), lossy: true };
  const plain = /[#0]/.test(code) && !/[E?]/.test(code);
  return { style: plain ? withDecimals('number', tail) : {}, lossy: true };
}

/** The format of a cell from the number format id and code of its style. */
export function readFormatCode(id: number, custom?: string): ReadFormat {
  const code = custom ?? BUILT_IN[id] ?? 'General';
  const same = (style: FormatStyle): ReadFormat => ({ style, lossy: false });
  if (/^general$/i.test(code)) return same({});
  if (code === '@') return same({ format: 'text' });
  if (isDateFormat(code))
    return /[yd]/i.test(code)
      ? {
          style: { format: 'date' },
          lossy: !/^yyyy\\?-mm\\?-dd$/i.test(code),
        }
      : { style: {}, lossy: true };
  let m = /^0(\.0+)?%$/.exec(code);
  if (m) return same(withDecimals('percent', m[1]));
  m = /^#,##0(\.0+)?$/.exec(code);
  if (m) return same(withDecimals('number', m[1]));
  m = /^0(\.0+)?$/.exec(code);
  if (m) return same({ decimals: m[1] ? m[1].length - 1 : 0 });
  return currencyFormat(code) ?? closest(code);
}
