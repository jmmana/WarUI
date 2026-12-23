import { shared } from './sparkline-shared.js';
import { type Shape, type Scene, type WarSparklineThreshold, type Series, type WarSparklinePointDetail, type WarSparklineActiveDetail, type WarSparklineTheme, type WarSparklineThemeFile, type WarSparklineMetrics, type WarSparklineErrorDetail } from './sparkline-types.js';
import { renderPie, renderBullet, thresholdList, trendDirection, trendColor, renderMarkers } from './sparkline-shapes.js';
import { getSparklineHost } from './sparkline-host.js';
import { renderCartesian } from './sparkline-cartesian.js';
import { problem, detail, pointText, triggers, placeTip, say, getPointAt } from './sparkline-tooltip.js';
import { groups } from './sparkline-constants.js';
import { nearest, engage, leave, onMove, onDown, onUp, onClick, onKey, showTable, play, stop } from './sparkline-interaction.js';
import { getSummary, summaryText, formatCount, setMessages } from './sparkline-locale.js';
import './sparkline-stream.js';
import { type WarSparklineMessages } from './sparkline-messages.js';
import { getToken, setTheme, exportTheme, importTheme, resolvedTheme, themeChanged, applyTokens } from './sparkline-theme.js';
import { whenIdle, checksum, getMetrics, willUpdate } from './sparkline-scene.js';
import { type PropertyValues } from 'lit';
import { featureModule } from '../../base/features.js';
import type * as Tooltip from './features/tooltip.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { usesCanvas, paint, renderShapes } from './sparkline-render.js';
import { SparklineBaseBehavior1 } from './sparkline-base-behavior-1.js';
import type { WarSparkline } from './war-sparkline.js';

/** Behavior group 2 of the sparkline. */
export class SparklineBaseBehavior2 extends SparklineBaseBehavior1 {
  protected drawPie(shapes: Shape[], positions: Scene['positions']): void { renderPie(getSparklineHost(this), shapes, positions); }

  protected drawBullet(shapes: Shape[], positions: Scene['positions']): void { renderBullet(getSparklineHost(this), shapes, positions); }

  protected drawCartesian(shapes: Shape[], positions: Scene['positions'], width: number, height: number,): void { renderCartesian(getSparklineHost(this), shapes, positions, width, height); }

  protected thresholdList(): WarSparklineThreshold[] { return thresholdList(getSparklineHost(this)); }

  protected trendDirection(delta: number): 'up' | 'down' | 'flat' { return trendDirection(getSparklineHost(this), delta); }

  protected trendColor(delta: number): string { return trendColor(getSparklineHost(this), delta); }

  protected drawMarkers(shapes: Shape[], map: Map<number, { x: number; y: number }>, main: Series, values: (number | null)[],): void { renderMarkers(getSparklineHost(this), shapes, map, main, values); }

  protected problem(): '' | 'empty' | 'short' | 'invalid' { return problem(getSparklineHost(this)); }

  protected detail(index: number, order = 0): WarSparklinePointDetail | null { return detail(getSparklineHost(this), index, order); }

  protected pointText(index: number): string { return pointText(getSparklineHost(this), index); }

  protected triggers(name: string): boolean { return triggers(getSparklineHost(this), name); }

  /** Makes a point active, or clears it with -1. */
  setActive(
    index: number,
    source: WarSparklineActiveDetail['source'] = 'api',
  ): void {
    const next = Math.max(-1, Math.min(index, getSparklineHost(this).count - 1));
    if (next === getSparklineHost(this).activeIndex) {
      if (next >= 0 && !getSparklineHost(this).tip) this.placeTip();
      return;
    }
    getSparklineHost(this).activeIndex = next;
    this.placeTip();
    this.emit<WarSparklineActiveDetail>('active-change', {
      index: next,
      point: this.detail(next),
      source,
    });
    if (source !== 'group') {
      if (next >= 0) this.say(next);
      for (const other of groups.get(getSparklineHost(this).group) ?? [])
        if (other !== (this as unknown as object)) other.setActive(next, 'group');
    }
  }

  protected placeTip(): void { placeTip(getSparklineHost(this)); }

  /** Keeps the rendered tooltip inside the viewport or the boundary element. */
  protected fitTip(): void { featureModule<typeof Tooltip>(this, 'tooltip')?.fitTip(getSparklineHost(this)); }

  protected say(index: number): void { say(getSparklineHost(this), index); }

  protected nearest(event: { clientX: number; clientY: number }): number { return nearest(getSparklineHost(this), event); }

  protected engage(): void { engage(getSparklineHost(this)); }

  protected leave(source: 'pointer' | 'keyboard' | 'touch'): void { leave(getSparklineHost(this), source); }

  protected readonly onMove = (event: PointerEvent): void => onMove(getSparklineHost(this), event);

  protected readonly onDown = (event: PointerEvent): void => onDown(getSparklineHost(this), event);

  protected readonly onUp = (event: PointerEvent): void => onUp(getSparklineHost(this), event);

  protected readonly onClick = (event: MouseEvent): void => onClick(getSparklineHost(this), event);

  protected onKey(event: KeyboardEvent): void { onKey(getSparklineHost(this), event); }

  /** The generated or custom text summary of the data. */
  getSummary(): string { return getSummary(getSparklineHost(this)); }

  protected summaryText(): string { return summaryText(getSparklineHost(this)); }

  protected formatCount(count: number): string { return formatCount(getSparklineHost(this), count); }

  /** Replaces texts, for example after a language pack was loaded. */
  setMessages(messages: Partial<WarSparklineMessages>): void { setMessages(getSparklineHost(this), messages); }

  /** Switches between the chart and a data table. */
  showTable(show = true): void { showTable(getSparklineHost(this), show); }

  /** Plays one tone per point, pitch following the value. Call it from a user action. */
  async play(): Promise<number> { return play(getSparklineHost(this)); }

  /** Stops the sound. */
  stop(): void { stop(getSparklineHost(this)); }

  /** Value of a `--war-sparkline-*` token as computed on this element. */
  getToken(name: string): string { return getToken(getSparklineHost(this), name); }

  setTheme(theme: WarSparklineTheme | ''): void { setTheme(getSparklineHost(this), theme); }

  /** The `--war-sparkline-*` tokens set on this instance. */
  exportTheme(): WarSparklineThemeFile { return exportTheme(getSparklineHost(this)); }

  /** Applies an exported theme; throws a readable error for invalid files. */
  importTheme(file: string | WarSparklineThemeFile): void { importTheme(getSparklineHost(this), file); }

  /** Index and host-relative position of a drawn point, equal for both backends. */
  getPointAt(index: number,): (WarSparklinePointDetail & { px: number; py: number }) | null { return getPointAt(getSparklineHost(this), index); }

  /** Resolves when no update, appended point or worker job is pending. */
  async whenIdle(): Promise<void> { return whenIdle(getSparklineHost(this)); }

  /** Short hash of the drawing; equal data and settings give equal values. */
  checksum(): string { return checksum(getSparklineHost(this)); }

  /** Timings of the last render. Nothing leaves the page. */
  getMetrics(): WarSparklineMetrics { return getMetrics(getSparklineHost(this)); }

  protected get resolvedTheme(): 'light' | 'dark' | 'high-contrast' | '' { return resolvedTheme(getSparklineHost(this)); }

  protected themeChanged(): void { themeChanged(getSparklineHost(this)); }

  protected applied: string[] = [];

  /** Writes theme, brand and size tokens on the host without touching author styles. */
  protected applyTokens(): void { applyTokens(getSparklineHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getSparklineHost(this), changed); }

  protected override updated(changed: PropertyValues): void {
    shared.totalRenders++;
    getSparklineHost(this).metrics.renders++;
    const has = (key: string) => changed.has(key as keyof WarSparkline);
    if (has('group')) getSparklineHost(this).joinGroup();
    if (has('dataSource')) getSparklineHost(this).subscribeSource();
    if (has('paused')) getSparklineHost(this).resume();
    if (has('theme') && changed.get('theme') !== undefined) this.themeChanged();
    this.applyTokens();
    const interactive = getSparklineHost(this).interactive && getSparklineHost(this).focusable && !getSparklineHost(this).decorative;
    if (interactive && !this.hasAttribute('tabindex')) {
      this.tabIndex = 0;
      getSparklineHost(this).tabIndexSet = true;
    } else if (!interactive && getSparklineHost(this).tabIndexSet) {
      this.removeAttribute('tabindex');
      getSparklineHost(this).tabIndexSet = false;
    }
    this.toggleAttribute('data-crisp', getSparklineHost(this).crisp);
    this.toggleAttribute('data-transition', getSparklineHost(this).themeTransition);
    const motion = getSparklineHost(this).motion !== 'none' && !getSparklineHost(this).testMode;
    this.toggleAttribute('data-animate', motion);
    this.toggleAttribute(
      'data-respect-motion',
      getSparklineHost(this).motion !== 'full' &&
        (WarUIConfig.get().respectReducedMotion ?? getSparklineHost(this).respectReducedMotion),
    );
    if (getSparklineHost(this).forcedColors) getSparklineHost(this).contrastMode = 'forced';
    if (has('activeIndex') && getSparklineHost(this).activeIndex >= 0 && !getSparklineHost(this).tip)
      this.placeTip();
    if (!getSparklineHost(this).interactive && getSparklineHost(this).tip) getSparklineHost(this).tip = null;
    this.fitTip();
    if (this.usesCanvas) this.paint();
    const problem = getSparklineHost(this).visible ? this.problem() : '';
    if (problem !== getSparklineHost(this).errorCause) {
      getSparklineHost(this).errorCause = problem;
      if (problem)
        this.emit<WarSparklineErrorDetail>('data-error', {
          cause: problem,
          message: getSparklineHost(this).error || getSparklineHost(this).text.empty,
        });
    }
    if (getSparklineHost(this).metricsMarks)
      performance.mark(`war-sparkline:${getSparklineHost(this).uid}:rendered`, {
        detail: this.getMetrics(),
      });
  }

  protected override performUpdate(): void {
    const start = performance.now();
    super.performUpdate();
    getSparklineHost(this).metrics.render = performance.now() - start;
  }

  protected get usesCanvas(): boolean { return usesCanvas(getSparklineHost(this)); }

  protected paint(): void { paint(getSparklineHost(this)); }

  protected renderShapes() { return renderShapes(getSparklineHost(this)); }
}
