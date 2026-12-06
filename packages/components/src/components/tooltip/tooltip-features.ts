import type { WarTooltipChartPoint } from './tooltip-integration.js';

/** Rarely used code, loaded with `import()` the first time it is needed. */
export interface TooltipFeatures {
  /** Keeps the lowest and highest point of every bucket, in x order. */
  extremes?(
    points: readonly WarTooltipChartPoint[],
    max: number,
  ): WarTooltipChartPoint[];
  /** Builds the local diagnostics panel. Nothing is ever sent anywhere. */
  buildDiagnosticsPanel?(
    doc: Document,
    labels: { title: string; clear: string; none: string },
    onClear: () => void,
  ): {
    element: HTMLElement;
    update(report: {
      timings: readonly { label: string; ms: number }[];
      warnings: readonly string[];
    }): void;
  };
}

export function extremes(
  points: readonly WarTooltipChartPoint[],
  max: number,
): WarTooltipChartPoint[] {
  if (points.length <= max) return [...points];
  const buckets = Math.max(1, Math.floor(max / 2));
  const size = points.length / buckets;
  const result: WarTooltipChartPoint[] = [];
  for (let bucket = 0; bucket < buckets; bucket++) {
    const slice = points.slice(
      Math.floor(bucket * size),
      Math.floor((bucket + 1) * size),
    );
    let low = slice[0];
    let high = slice[0];
    for (const point of slice) {
      if (low && point.y < low.y) low = point;
      if (high && point.y > high.y) high = point;
    }
    if (low && high)
      result.push(
        ...(low === high ? [low] : low.x <= high.x ? [low, high] : [high, low]),
      );
  }
  return result.slice(0, max);
}

export function buildDiagnosticsPanel(
  doc: Document,
  labels: { title: string; clear: string; none: string },
  onClear: () => void,
) {
  const element = doc.createElement('section');
  element.setAttribute('part', 'diagnostics');
  element.setAttribute('role', 'region');
  element.setAttribute('aria-label', labels.title);
  const clear = doc.createElement('button');
  clear.type = 'button';
  clear.textContent = labels.clear;
  clear.addEventListener('click', onClear);
  const timings = doc.createElement('ul');
  timings.setAttribute('data-diagnostics-timings', '');
  const warnings = doc.createElement('ul');
  warnings.setAttribute('data-diagnostics-warnings', '');
  element.append(clear, timings, warnings);
  let signature = '';
  return {
    element,
    update(report: {
      timings: readonly { label: string; ms: number }[];
      warnings: readonly string[];
    }) {
      const next = JSON.stringify(report);
      if (next === signature) return;
      signature = next;
      const item = (text: string) => {
        const li = doc.createElement('li');
        li.textContent = text;
        return li;
      };
      timings.replaceChildren(
        ...report.timings.slice(-20).map((t) => item(`${t.label}: ${t.ms} ms`)),
      );
      warnings.replaceChildren(
        ...(report.warnings.length
          ? report.warnings.map(item)
          : [item(labels.none)]),
      );
    },
  };
}
