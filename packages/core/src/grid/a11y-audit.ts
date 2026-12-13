export interface WarGridA11yNode {
  readonly role: string;
  readonly name?: string;
  readonly tabIndex?: number;
}
export interface WarGridA11yIssue {
  readonly rule: string;
  readonly index: number;
}

/** Contrast ratio between two sRGB colours given as 0xRRGGBB. */
export function gridContrastRatio(a: number, b: number): number {
  const lum = (c: number) => {
    const ch = [(c >> 16) & 255, (c >> 8) & 255, c & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return (
      0.2126 * (ch[0] ?? 0) + 0.7152 * (ch[1] ?? 0) + 0.0722 * (ch[2] ?? 0)
    );
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

/** Audits a flat accessibility tree against basic rules. */
export function auditGridA11y(
  nodes: readonly WarGridA11yNode[],
): WarGridA11yIssue[] {
  const issues: WarGridA11yIssue[] = [];
  nodes.forEach((n, index) => {
    if (['columnheader', 'gridcell', 'button'].includes(n.role) && !n.name)
      issues.push({ rule: 'name-required', index });
    if (n.role === 'button' && n.tabIndex !== undefined && n.tabIndex < 0)
      issues.push({ rule: 'not-focusable', index });
  });
  return issues;
}
