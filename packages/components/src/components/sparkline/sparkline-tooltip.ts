import type { WarSparklinePointDetail } from './sparkline-types.js';
import type { SparklineHost } from './sparkline-host.js';

/** Executes problem for WarSparkline. */
export function problem(host: SparklineHost): '' | 'empty' | 'short' | 'invalid' {
  if (host.error) return 'invalid';
  const points = host.model.flatMap((s) => s.points);
  const valid = points.filter((p) => p.y !== null).length;
  if (!points.length) return host.job ? '' : 'empty';
  if (!valid) return 'invalid';
  return valid < host.minPoints ? 'short' : '';
}

/** Executes detail for WarSparkline. */
export function detail(host: SparklineHost, index: number, order = 0): WarSparklinePointDetail | null {
  const series = host.model[order];
  const point = series?.points[index];
  if (!series || !point) return null;
  return {
    index,
    value: point.y,
    x: point.x,
    label:
      point.label || (host.xType === 'time' ? host.formatDate(point.x) : ''),
    series: series.name,
    seriesIndex: order,
  };
}

/** Executes pointText for WarSparkline. */
export function pointText(host: SparklineHost, index: number): string {
  return host.model
    .map((series, order) => {
      if (!series.tooltip) return '';
      const detail = host.detail(index, order);
      if (!detail) return '';
      if (host.renderLabel) return host.renderLabel(detail);
      if (typeof host.tooltipFormat === 'function')
        return host.tooltipFormat(detail);
      const template =
        host.tooltipTemplate ||
        (typeof host.tooltipFormat === 'string' ? host.tooltipFormat : '');
      const values: Record<string, string> = {
        value: host.formatValue(detail.value),
        index: String(index + 1),
        label: detail.label,
        series: detail.series,
      };
      if (template)
        return template.replace(
          /\{(value|index|label|series)\}/g,
          (_, key: string) => values[key]!,
        );
      const name = [detail.series, detail.label].filter(Boolean).join(' ');
      return name ? `${name}: ${values['value']}` : values['value']!;
    })
    .filter(Boolean)
    .join('\n');
}

/** Executes triggers for WarSparkline. */
export function triggers(host: SparklineHost, name: string): boolean {
  return host.interactive && host.tooltipTrigger.split(/\s+/).includes(name);
}

/** Executes placeTip for WarSparkline. */
export function placeTip(host: SparklineHost): void {
  clearTimeout(host.tipTimer);
  const index = host.activeIndex;
  if (index < 0 || !host.tooltip || !host.interactive) {
    host.tip = null;
    return;
  }
  const plot = host.renderRoot?.querySelector('[part="plot"]');
  const at = host.scene.positions.find((m) => m.has(index))?.get(index);
  if (!plot || !at) {
    host.tip = null;
    return;
  }
  const rect = plot.getBoundingClientRect();
  host.tip = {
    text: host.pointText(index),
    x: rect.left + (at.x / host.boxWidth) * rect.width,
    y: rect.top + (at.y / host.boxHeight) * rect.height,
  };
  if (host.tooltipDismiss > 0)
    host.tipTimer = setTimeout(() => (host.tip = null), host.tooltipDismiss);
}

/** Executes say for WarSparkline. */
export function say(host: SparklineHost, index: number): void {
  if (host.announce === 'off' || host.decorative) return;
  const detail = host.detail(index);
  if (!detail) return;
  let text = host.announceFormat
    ? host.announceFormat(detail)
    : host.pointText(index).replaceAll('\n', '; ');
  if (host.announce === 'full' && !host.announceFormat)
    text += `, ${host.text.position
      .replace('{index}', String(index + 1))
      .replace('{count}', String(host.count))}`;
  // Rapid moves are merged: only the newest message inside the window is spoken.
  clearTimeout(host.announceTimer);
  const wait = host.lastAnnounce + host.announceDelay - Date.now();
  const speak = () => {
    host.lastAnnounce = Date.now();
    host.announcement = text;
  };
  if (wait <= 0) speak();
  else host.announceTimer = setTimeout(speak, wait);
}

/** Executes getPointAt for WarSparkline. */
export function getPointAt(host: SparklineHost, index: number,): (WarSparklinePointDetail & { px: number; py: number }) | null {
  const detail = host.detail(index);
  const at = host.scene.positions[0]?.get(index);
  return detail && at
    ? {
        ...detail,
        px: Math.round(at.x * 100) / 100,
        py: Math.round(at.y * 100) / 100,
      }
    : null;
}
