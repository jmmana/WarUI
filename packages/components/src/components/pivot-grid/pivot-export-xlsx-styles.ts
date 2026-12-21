import { formatEscapedXml } from './pivot-export-cells.js';

interface Xf {
  numFmt: string;
  bold: boolean;
  indent: number;
  fill?: string;
  halign?: string;
}

const BUILTIN_FORMATS: Record<string, number> = {
  General: 0,
  '0': 1,
  '0.00': 2,
  '#,##0': 3,
  '#,##0.00': 4,
  '0%': 9,
  '0.00%': 10,
};

/** Cell formats of a workbook, deduplicated, written as styles.xml. */
export class Styles {
  private readonly fmts: string[] = [];
  private readonly xfs: Xf[] = [{ numFmt: 'General', bold: false, indent: 0 }];
  private readonly fills: string[] = [];

  /** Index of a cell format, added when new. */
  id(x: Partial<Xf>): number {
    const full: Xf = { numFmt: 'General', bold: false, indent: 0, ...x };
    const key = JSON.stringify(full);
    const at = this.xfs.findIndex((e) => JSON.stringify(e) === key);
    if (at >= 0) return at;
    this.xfs.push(full);
    return this.xfs.length - 1;
  }

  /** Number format id: built in, or custom from 164. */
  private resolveNumberFormatId(f: string): number {
    const b = BUILTIN_FORMATS[f];
    if (b !== undefined) return b;
    if (/^yyyy-mm-dd$/.test(f) && !this.fmts.includes(f)) this.fmts.push(f);
    let at = this.fmts.indexOf(f);
    if (at < 0) {
      this.fmts.push(f);
      at = this.fmts.length - 1;
    }
    return 164 + at;
  }

  /** Fill id of a solid colour, added when new. */
  private resolveFillId(color: string | undefined): number {
    if (!color) return 0;
    let at = this.fills.indexOf(color);
    if (at < 0) {
      this.fills.push(color);
      at = this.fills.length - 1;
    }
    return at + 2;
  }

  /** The `xf` element of a cell format. */
  private createXfXml(x: Xf): string {
    const nf = this.resolveNumberFormatId(x.numFmt);
    const fill = this.resolveFillId(x.fill);
    const align =
      x.indent || x.halign
        ? `<alignment${x.halign ? ` horizontal="${x.halign}"` : ''}${x.indent ? ` indent="${x.indent}"` : ''}/>`
        : '';
    return `<xf numFmtId="${nf}" fontId="${x.bold ? 1 : 0}" fillId="${fill}" borderId="0" xfId="0" applyNumberFormat="1"${x.bold ? ' applyFont="1"' : ''}${fill ? ' applyFill="1"' : ''}${align ? ' applyAlignment="1">' + align + '</xf>' : '/>'}`;
  }

  /** The styles.xml part. */
  xml(): string {
    const xfXml = this.xfs.map((x) => this.createXfXml(x));
    const custom = [...this.fmts];
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      (custom.length
        ? `<numFmts count="${custom.length}">${custom.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${formatEscapedXml(f)}"/>`).join('')}</numFmts>`
        : '') +
      '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
      `<fills count="${this.fills.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${this.fills.map((c) => `<fill><patternFill patternType="solid"><fgColor rgb="${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>` +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      `<cellXfs count="${xfXml.length}">${xfXml.join('')}</cellXfs>` +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>'
    );
  }
}
