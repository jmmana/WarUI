/** Pure layout diagnostics for WarCalendar (CALE-A01-F27). No overlay code lives here. */

export interface LayoutReportInput {
  readonly sizing: 'fixed' | 'auto' | 'fill' | 'aspect';
  readonly breakpoint: string | null;
  readonly root: { readonly width: number; readonly height: number };
  readonly parent: { readonly width: number; readonly height: number };
  readonly regions: Readonly<Record<string, number>>;
  readonly hidden: boolean;
}

export interface LayoutReport extends LayoutReportInput {
  readonly warnings: readonly string[];
}

export function buildLayoutReport(input: LayoutReportInput): LayoutReport {
  const warnings: string[] = [];
  if (input.hidden) warnings.push('container is hidden or has no size; layout is deferred');
  if (input.sizing === 'fill' && input.parent.height === 0 && !input.hidden) {
    warnings.push('parent height is 0, fill mode cannot resolve');
  }
  if (input.sizing === 'fixed' && input.root.height > 0) {
    const chrome = Object.entries(input.regions)
      .filter(([name]) => name !== 'body')
      .reduce((sum, [, height]) => sum + height, 0);
    if (chrome >= input.root.height) warnings.push('chrome is taller than the fixed height');
  }
  if (input.root.width === 0 && !input.hidden) warnings.push('root width is 0');
  return { ...input, warnings };
}
