import type { DescribeFormat, WarPivotGridFilterExplanation } from './pivot-filter-model-types.js';
import { memberText, type WarPivotGridFilter } from './pivot-filter-sort.js';
import { PivotFilterRestoreBase } from './pivot-filter-base-restore.js';


/** Text descriptions and explanations of the active filters. */
export class PivotFilterDescribeBase extends PivotFilterRestoreBase {
  // ---------------------------------------------------------- description

  describe(field: string): string {
    const caption = this.host.fieldCaption(field);
    const texts = this.host.descriptions();
    const parts = this.getFilters(field).map((f) => {
      const tpl = texts?.[f.type];
      const fmt: DescribeFormat = (d, fallback) =>
        tpl
          ? tpl.replace(/\{(\w+)\}/g, (_m, k: string) => memberText(d[k]))
          : fallback;
      return this.describeFilter(f, caption, fmt);
    });
    const sel = this.report.get(field);
    if (sel?.length) parts.push(`${caption}: ${sel.length} selected`);
    return parts.join('; ');
  }


  /** Text of a members, label or value filter. */
  protected describeFilter(
    f: WarPivotGridFilter,
    caption: string,
    fmt: DescribeFormat,
  ): string {
    switch (f.type) {
      case 'members':
        return fmt(
          { field: caption, count: (f.include ?? f.exclude ?? []).length },
          f.include
            ? `${caption}: ${f.include.length} selected`
            : `${caption}: ${(f.exclude ?? []).length} hidden`,
        );
      case 'label':
        return fmt(
          {
            field: caption,
            operator: f.operator,
            value: f.value,
            valueTo: f.valueTo ?? '',
          },
          `${caption} ${f.operator} ${f.value}${f.valueTo !== undefined ? ` and ${f.valueTo}` : ''}`,
        );
      case 'value':
        return fmt(
          {
            field: caption,
            operator: f.operator,
            value: f.value,
            valueTo: f.valueTo ?? '',
          },
          `${caption} value ${f.operator} ${f.value}${f.valueTo !== undefined ? ` and ${f.valueTo}` : ''}`,
        );
      default:
        return this.describeRanked(f, caption, fmt);
    }
  }


  /** Text of a top or bottom filter, or a date filter. */
  protected describeRanked(
    f: Exclude<WarPivotGridFilter, { type: 'members' | 'label' | 'value' }>,
    caption: string,
    fmt: DescribeFormat,
  ): string {
    switch (f.type) {
      case 'topN':
        return fmt(
          { field: caption, direction: f.direction ?? 'top', count: f.count },
          `${f.direction === 'bottom' ? 'Bottom' : 'Top'} ${f.count} ${caption}`,
        );
      case 'topPercent':
        return fmt(
          {
            field: caption,
            direction: f.direction ?? 'top',
            percent: f.percent,
          },
          `${f.direction === 'bottom' ? 'Bottom' : 'Top'} ${f.percent}% of ${caption}`,
        );
      case 'topSum':
        return fmt(
          {
            field: caption,
            direction: f.direction ?? 'top',
            threshold: f.threshold,
          },
          `${f.direction === 'bottom' ? 'Bottom' : 'Top'} ${caption} totalling ${f.threshold}${f.thresholdKind === 'percentOfTotal' ? '%' : ''}`,
        );
      case 'date':
        return fmt(
          { field: caption },
          f.relative
            ? `${caption} ${f.relative.direction} ${f.relative.count ?? 1} ${f.relative.unit}`
            : `${caption} ${f.operator ?? 'between'} ${String(f.from ?? '')}${f.to ? ` and ${String(f.to)}` : ''}`,
        );
    }
  }


  explain(): WarPivotGridFilterExplanation {
    return {
      order: this.host.order(),
      totalsMode: 'visible',
      steps: this.steps.map((s) => ({ ...s })),
    };
  }
}
