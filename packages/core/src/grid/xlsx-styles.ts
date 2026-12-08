/** GRID-A20-F09: style table, number formats and widths for XLSX output. */

export interface XlsxFont {
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly underline?: boolean;
  readonly size?: number;
  readonly name?: string;
  /** Hex colour such as `#C00000` or `C00000`. Named colours are rejected. */
  readonly color?: string;
}

export interface XlsxFill {
  readonly color: string;
}

export type XlsxBorderStyle =
  'thin' | 'medium' | 'thick' | 'dashed' | 'dotted' | 'double' | 'hair';

export interface XlsxBorderSide {
  readonly style: XlsxBorderStyle;
  readonly color?: string;
}

export interface XlsxBorder {
  readonly left?: XlsxBorderSide;
  readonly right?: XlsxBorderSide;
  readonly top?: XlsxBorderSide;
  readonly bottom?: XlsxBorderSide;
}

export interface XlsxAlignment {
  readonly horizontal?: 'left' | 'center' | 'right' | 'fill' | 'justify';
  readonly vertical?: 'top' | 'center' | 'bottom';
  readonly wrapText?: boolean;
}

/** Style object schema for headers and cells. Every field is optional. */
export interface XlsxCellStyle {
  readonly font?: XlsxFont;
  readonly fill?: XlsxFill;
  readonly border?: XlsxBorder;
  readonly alignment?: XlsxAlignment;
  /** Custom number format code. Invalid codes fall back to General. */
  readonly numberFormat?: string;
  /** Sheet-protection flags: `locked` defaults to true; `hidden` hides formulas. */
  readonly protection?: { readonly locked?: boolean; readonly hidden?: boolean };
}

export type XlsxStyleWarning = 'invalid-number-format' | 'invalid-color';

export const xlsxHeaderPresets = {
  bold: { font: { bold: true } },
  accent: {
    font: { bold: true, color: '#FFFFFF' },
    fill: { color: '#1F4E79' },
    alignment: { vertical: 'center' },
  },
  subtle: {
    font: { bold: true },
    fill: { color: '#E7E6E6' },
    border: { bottom: { style: 'thin', color: '#7F7F7F' } },
  },
} as const satisfies Record<string, XlsxCellStyle>;

export type XlsxHeaderPreset = keyof typeof xlsxHeaderPresets;

const builtInNumberFormats = new Map<string, number>([
  ['General', 0],
  ['0', 1],
  ['0.00', 2],
  ['#,##0', 3],
  ['#,##0.00', 4],
  ['0%', 9],
  ['0.00%', 10],
]);

/**
 * Accepts the documented subset: digit placeholders, separators, percent,
 * scientific, text placeholders, quoted literals, escapes, colour and
 * condition brackets, up to four `;` sections, and date and time tokens.
 */
export function isValidNumberFormat(code: string): boolean {
  if (!code.length || code.length > 255 || /[\u0000-\u001F<>]/u.test(code))
    return false;
  if (code === 'General') return true;
  const quotes = code.match(/"/gu)?.length ?? 0;
  if (quotes % 2 !== 0) return false;
  const stripped = code
    .replace(/"[^"]*"/gu, '')
    .replace(/\\./gu, '')
    .replace(/\[[^\]]*\]/gu, (match) => (match.includes('[') ? '' : match));
  if (/[[\]]/u.test(stripped)) return false;
  if (code.split(';').length > 4) return false;
  const remainder = stripped.replace(/General/gu, '0');
  if (!/^[0#?.,%+\-/:;@*_()$€£¥ eEyYmMdDhHsSAaPp]*$/u.test(remainder))
    return false;
  return /[0#?@yYmMdDhHsS]/u.test(remainder) || /General/u.test(stripped);
}

/** Converts `#RRGGBB`, `RRGGBB` or `AARRGGBB` to the ARGB form XLSX stores. */
export function toArgb(color: string): string | undefined {
  const match = /^#?([0-9a-f]{6}|[0-9a-f]{8})$/iu.exec(color);
  if (!match) return undefined;
  const hex = match[1]!.toUpperCase();
  return hex.length === 6 ? `FF${hex}` : hex;
}

function escapeAttribute(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

interface Xf {
  readonly numFmtId: number;
  readonly fontId: number;
  readonly fillId: number;
  readonly borderId: number;
  readonly alignment: string;
  readonly protection: string;
}

/**
 * De-duplicating registry for fonts, fills, borders, number formats and cell
 * formats. Equal styles map to one `cellXfs` entry.
 */
export function createStyleRegistry(
  warn: (code: XlsxStyleWarning) => void = () => undefined,
) {
  const fonts: string[] = [
    '<font><sz val="11"/><name val="Calibri"/></font>',
  ];
  const fills: string[] = [
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
  ];
  const borders: string[] = [
    '<border><left/><right/><top/><bottom/><diagonal/></border>',
  ];
  const customFormats: string[] = [];
  const formatIds = new Map<string, number>();
  const xfs: Xf[] = [
    { numFmtId: 0, fontId: 0, fillId: 0, borderId: 0, alignment: '', protection: '' },
  ];
  const xfIndex = new Map<string, number>();
  xfIndex.set(JSON.stringify(xfs[0]), 0);

  const intern = (list: string[], xml: string): number => {
    const found = list.indexOf(xml);
    if (found >= 0) return found;
    list.push(xml);
    return list.length - 1;
  };
  const colour = (value: string | undefined): string | undefined => {
    if (value === undefined) return undefined;
    const argb = toArgb(value);
    if (!argb) warn('invalid-color');
    return argb;
  };
  const numFmt = (code: string | undefined): number => {
    if (code === undefined) return 0;
    if (!isValidNumberFormat(code)) {
      warn('invalid-number-format');
      return 0;
    }
    const builtIn = builtInNumberFormats.get(code);
    if (builtIn !== undefined) return builtIn;
    const known = formatIds.get(code);
    if (known !== undefined) return known;
    const id = 164 + customFormats.length;
    customFormats.push(
      `<numFmt numFmtId="${id}" formatCode="${escapeAttribute(code)}"/>`,
    );
    formatIds.set(code, id);
    return id;
  };

  // The date format used for typed date cells is always style 1.
  const dateFormat = numFmt('yyyy-mm-dd hh:mm:ss');
  const dateXf: Xf = {
    numFmtId: dateFormat,
    fontId: 0,
    fillId: 0,
    borderId: 0,
    alignment: '',
    protection: '',
  };
  xfs.push(dateXf);
  xfIndex.set(JSON.stringify(dateXf), 1);

  function side(
    name: string,
    value: XlsxBorderSide | undefined,
  ): string {
    if (!value) return `<${name}/>`;
    const argb = colour(value.color);
    return `<${name} style="${value.style}">${
      argb ? `<color rgb="${argb}"/>` : '<color auto="1"/>'
    }</${name}>`;
  }

  return {
    /** Style index for a style, creating table entries on first use. */
    resolve(style: XlsxCellStyle | undefined): number {
      if (!style) return 0;
      let fontId = 0;
      if (style.font) {
        const argb = colour(style.font.color);
        fontId = intern(
          fonts,
          `<font>${style.font.bold ? '<b/>' : ''}${
            style.font.italic ? '<i/>' : ''
          }${style.font.underline ? '<u/>' : ''}<sz val="${
            style.font.size ?? 11
          }"/>${argb ? `<color rgb="${argb}"/>` : ''}<name val="${escapeAttribute(
            style.font.name ?? 'Calibri',
          )}"/></font>`,
        );
      }
      let fillId = 0;
      if (style.fill) {
        const argb = colour(style.fill.color);
        if (argb) {
          fillId = intern(
            fills,
            `<fill><patternFill patternType="solid"><fgColor rgb="${argb}"/><bgColor indexed="64"/></patternFill></fill>`,
          );
        }
      }
      let borderId = 0;
      if (style.border) {
        borderId = intern(
          borders,
          `<border>${side('left', style.border.left)}${side(
            'right',
            style.border.right,
          )}${side('top', style.border.top)}${side(
            'bottom',
            style.border.bottom,
          )}<diagonal/></border>`,
        );
      }
      const alignment = style.alignment
        ? `<alignment${
            style.alignment.horizontal
              ? ` horizontal="${style.alignment.horizontal}"`
              : ''
          }${
            style.alignment.vertical
              ? ` vertical="${style.alignment.vertical}"`
              : ''
          }${style.alignment.wrapText ? ' wrapText="1"' : ''}/>`
        : '';
      const protection = style.protection
        ? `<protection${style.protection.locked === false ? ' locked="0"' : ''}${style.protection.hidden ? ' hidden="1"' : ''}/>`
        : '';
      const xf: Xf = {
        numFmtId: numFmt(style.numberFormat),
        fontId,
        fillId,
        borderId,
        alignment,
        protection,
      };
      const key = JSON.stringify(xf);
      const known = xfIndex.get(key);
      if (known !== undefined) return known;
      xfs.push(xf);
      xfIndex.set(key, xfs.length - 1);
      return xfs.length - 1;
    },
    /** Number of cell formats, for the de-duplication tests. */
    get size(): number {
      return xfs.length;
    },
    toXml(sheetNamespace: string): string {
      const xfXml = xfs
        .map((xf) => {
          const attributes = `numFmtId="${xf.numFmtId}" fontId="${xf.fontId}" fillId="${xf.fillId}" borderId="${xf.borderId}" xfId="0"${
            xf.numFmtId ? ' applyNumberFormat="1"' : ''
          }${xf.fontId ? ' applyFont="1"' : ''}${
            xf.fillId ? ' applyFill="1"' : ''
          }${xf.borderId ? ' applyBorder="1"' : ''}${
            xf.alignment ? ' applyAlignment="1"' : ''
          }${xf.protection ? ' applyProtection="1"' : ''}`;
          return xf.alignment || xf.protection
            ? `<xf ${attributes}>${xf.alignment}${xf.protection}</xf>`
            : `<xf ${attributes}/>`;
        })
        .join('');
      return `<styleSheet xmlns="${sheetNamespace}"><numFmts count="${customFormats.length}">${customFormats.join('')}</numFmts><fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfXml}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    },
  };
}

export interface XlsxAutoWidth {
  /** Largest width in characters. Default 60. */
  readonly max?: number;
  /** Smallest width in characters. Default 6. */
  readonly min?: number;
}

/**
 * Auto-width: the longest line of any rendered value (multi-line text counts
 * its longest line) plus two characters of padding, clamped to `min`..`max`.
 */
export function computeColumnWidth(
  values: readonly string[],
  options: XlsxAutoWidth = {},
): number {
  const max = options.max ?? 60;
  const min = Math.min(options.min ?? 6, max);
  let longest = 0;
  for (const value of values) {
    for (const line of value.split(/\r\n|\r|\n/u)) {
      longest = Math.max(longest, [...line].length);
    }
  }
  return Math.min(max, Math.max(min, longest + 2));
}
