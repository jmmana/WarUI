import { shared } from './sparkline-shared.js';
import { SparklineProperties1 } from './sparkline-properties-1.js';
import { SparklineProperties2 } from './sparkline-properties-2.js';
import { SparklineProperties3 } from './sparkline-properties-3.js';
import { SparklineProperties4 } from './sparkline-properties-4.js';
import { SparklineProperties5 } from './sparkline-properties-5.js';
import { createTheme } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { sparklineStyles } from './sparkline-styles.js';
import { defineFeatures } from '../../base/features.js';
import { sizes, groups, live, resized } from './sparkline-constants.js';

export type { WarSparklineTheme, WarSparklineSymbolSet, WarSparklineSeries, WarSparklineMarker, WarSparklineThreshold, WarSparklineVerticalMarker, WarSparklineBand, WarSparklineRule, WarSparklinePointDetail, WarSparklineActiveDetail, WarSparklineErrorDetail, WarSparklineThemeDetail, WarSparklineProgressDetail, WarSparklineThemeFile, WarSparklineFormatter, WarSparklineMetrics, WarSparklineSource } from './sparkline-types.js';

export { WarUIConfig };

/**
 * Compact inline chart: line, area, bar, win/loss, pie and bullet sparklines
 * with markers, tooltips, keyboard exploration, streaming and a text summary.
 * @tag war-sparkline
 *
 * @slot empty - Replaces the empty state text.
 * @slot tooltip - Static content shown inside the tooltip after the value.
 * @slot start - Content before the plot.
 * @slot end - Content after the plot.
 * @csspart plot - Drawing box.
 * @csspart data - Group of data shapes.
 * @csspart line - Line path.
 * @csspart area - Area path.
 * @csspart bar - Bar or column.
 * @csspart marker - Point marker.
 * @csspart band - Range band.
 * @csspart threshold - Threshold line.
 * @csspart tooltip - Tooltip box.
 * @csspart label - Start and end value labels.
 * @csspart trend - Trend indicator.
 * @csspart legend - Band and threshold legend.
 * @csspart empty - Empty or error state.
 *
 * @fires {CustomEvent<WarSparklinePointDetail>} war-point-click - A point was clicked or chosen with Enter.
 * @fires {CustomEvent<null>} war-background-click - The plot was clicked away from any point.
 * @fires {CustomEvent<WarSparklineActiveDetail>} war-active-change - The active point changed.
 * @fires {CustomEvent<WarSparklineErrorDetail>} war-data-error - The data is empty, short or invalid.
 * @fires {CustomEvent<WarSparklineThemeDetail>} war-theme-change - The theme changed.
 * @fires {CustomEvent<WarSparklineProgressDetail>} war-progress - Worker downsampling advanced.
 */
export class WarSparkline extends SparklineProperties5 {

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    extras: {
      props: { showBandLegend: false, tableToggle: false, sonify: false },
      load: () => import('./features/extras.js'),
    },
    shapes: {
      props: { type: 'line', series: undefined },
      load: () => import('./features/shapes.js'),
    },
    worker: {
      props: { worker: false },
      load: () => import('./features/worker.js'),
    },
    renderer: {
      props: { renderer: 'svg', backend: undefined },
      load: () => import('./features/renderer.js'),
    },
    tooltip: {
      props: { activeIndex: -1 },
      load: () => import('./features/tooltip.js'),
    },
    table: {
      props: { tableView: false },
      load: () => import('./features/table.js'),
    },
  });

  static override styles = [WarElement.styles, sparklineStyles];
  static override properties = {
    ...SparklineProperties1.properties,
    ...SparklineProperties2.properties,
    ...SparklineProperties3.properties,
    ...SparklineProperties4.properties,
    ...SparklineProperties5.properties,
  };

  /** Live instances, shared observers and total renders on this page. */
  static get renderStats(): {
    instances: number;
    observed: number;
    renders: number;
  } {
    return {
      instances: live.size,
      observed: resized.size,
      renders: shared.totalRenders,
    };
  }

  static get memoryStats(): { instances: number; groups: number } {
    return { instances: live.size, groups: groups.size };
  }

  /** Registers a `size` preset made of `--war-sparkline-*` tokens. */
  static registerSize(name: string, tokens: Record<string, string>): void {
    sizes.set(name, tokens);
  }

  /** Light and dark token sets from one brand colour, with contrast results. */
  static generateTheme(brandColor: string) {
    return {
      light: createTheme({ color: brandColor, scheme: 'light' }),
      dark: createTheme({ color: brandColor, scheme: 'dark' }),
    };
  }
  constructor() {
    super();
    this.addEventListener('keydown', (event) => this.onKey(event));
    this.addEventListener('focus', () => {
      if (!this.triggers('focus') || this.activeIndex >= 0) return;
      this.setActive(this.count - 1, 'keyboard');
    });
    this.addEventListener('blur', () => this.leave('keyboard'));
  }
}

defineWarElement('sparkline', WarSparkline);

declare global {
  interface HTMLElementTagNameMap {
    'war-sparkline': WarSparkline;
  }
}
