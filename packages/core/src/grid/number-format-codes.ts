/** Validates a spreadsheet-style number format (e.g. #,##0.00;[Red]-#,##0.00). */
export function validateGridNumberFormat(code: string): string | undefined {
  if (!code.trim()) return 'Format is empty';
  if (code.split(';').length > 4) return 'At most four sections are allowed';
  if (!/[0#?]/.test(code.replace(/\[[^\]]*\]|"[^"]*"/g, '')))
    return 'Format needs a digit placeholder';
  return undefined;
}

/** Formats a number with a code: sections are positive;negative;zero. Supports #,##0.00 and %. */
export function formatGridNumberCode(value: number, code: string): string {
  const sections = code.split(';');
  const section =
    value < 0 && sections[1]
      ? sections[1]
      : value === 0 && sections[2]
        ? sections[2]
        : (sections[0] ?? '');
  const body = section.replace(/\[[^\]]*\]/g, '');
  const pct = body.includes('%');
  const dec = /\.([0#]+)/.exec(body)?.[1]?.length ?? 0;
  const abs = Math.abs(value) * (pct ? 100 : 1);
  let num = abs.toFixed(dec);
  if (body.includes(','))
    num = num
      .replace(/\B(?=(\d{3})+(?!\d))/, ',')
      .replace(/(\d)(?=(\d{3})+(\.|$))/g, '$1,');
  const head = body.replace(/[0#?,.%]+.*$/, '').replace(/"/g, '');
  const tail = body.replace(/^[^%]*?[0#?,.]+/, '').replace(/"/g, '');
  const neg = value < 0 && !sections[1] ? '-' : '';
  return `${neg}${head}${num}${tail}`;
}
