import { nothing, type PropertyValues, type SVGTemplateResult } from 'lit';
import { watchLocale } from '../../base/locale-watch.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarChartFeature } from './chart-features.js';
import type { WarChartMark } from './chart-types.js';
import type { ChartBox } from './chart-element-types.js';
import { getChartElementHost } from './chart-element-host.js';
import { getChartPart, getPendingParts } from './chart-parts.js';
import './chart-element-data.js';
import { willUpdate, applyTheme } from './chart-element-state.js';
import { markNode, mark as markMethod, fill, defs, markFrom, tipAt, showTooltip, hideTooltip, over, out, activate, press, menu, key, focused } from './chart-element-interaction.js';
import { renderTable, renderState, plotBox, hasNoData, render } from './chart-element-render.js';

/** Campos internos, ciclo de vida de Lit, marcas, interacción y renderizado de `WarChartElement`. */
export abstract class ChartElementBaseLifecycle extends WarElement {
  protected marks: WarChartMark[] = [];

  private readonly opened = new Map<string, unknown[]>();

  private previous = new Map<string, number>();

  private target = new Map<string, number>();

  private frameId = 0;

  private timer: ReturnType<typeof setInterval> | undefined;

  private abort: AbortController | undefined;

  private anchor = '';

  private idle: (() => void)[] = [];

  private appliedTheme: string[] = [];

  private readonly loadedFeatureSet = new Set<WarChartFeature>();

  protected readonly uid = `war-chart-${Math.random().toString(36).slice(2, 8)}`;

  /** Turns the current records into marks. */
  protected abstract buildMarks(records: unknown[]): WarChartMark[];

  /** Draws the visible marks. */
  protected abstract draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult | SVGTemplateResult[];

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(([entry]) => {
        const next = Math.round(entry!.contentRect.width);
        if (next && next !== getChartElementHost(this).measured) getChartElementHost(this).measured = next;
      });
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && getChartElementHost(this).tip) getChartElementHost(this).tip = null;
    };
    this.ownerDocument.addEventListener('keydown', escape);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', escape),
    );
    this.disposables.add(() => {
      getChartElementHost(this).pause();
      getChartElementHost(this).settle();
      getChartElementHost(this).abort?.abort();
    });
  }

  /** @ignore Also waits for the chart parts this update asked for. */
  protected override getUpdateComplete(): Promise<boolean> {
    return super.getUpdateComplete().then((done) => {
      const parts = getPendingParts(this);
      return parts ? parts.then(() => this.getUpdateComplete()) : done;
    });
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getChartElementHost(this), changed); }

  private applyTheme(isChange: boolean): void { applyTheme(getChartElementHost(this), isChange); }

  override render() { return render(getChartElementHost(this)); }

  /** Content of the tooltip of a mark. */
  protected tooltipContent(mark: WarChartMark): unknown { return getChartPart(this, 'tooltip')?.renderTooltipContent(getChartElementHost(this), mark); }

  private renderTooltip() {
    const part = getChartElementHost(this).tip ? getChartPart(this, 'tooltip') : undefined;
    return part?.renderTooltipBox(getChartElementHost(this)) ?? nothing;
  }

  private renderTable() { return renderTable(getChartElementHost(this)); }

  private renderState(kind: 'loading' | 'error' | 'empty') { return renderState(getChartElementHost(this), kind); }

  /** Size of the drawing in pixels. */
  protected plotBox(): ChartBox { return plotBox(getChartElementHost(this)); }

  /** True when there is nothing to draw; the empty state is shown instead. */
  protected hasNoData(): boolean { return hasNoData(getChartElementHost(this)); }

  private markNode(key: string): SVGGElement | undefined { return markNode(getChartElementHost(this), key); }

  /** Wraps the shapes of one mark with its semantics and states. */
  protected mark(mark: WarChartMark, index: number, content: SVGTemplateResult | SVGTemplateResult[], transform = '',): SVGTemplateResult { return markMethod(getChartElementHost(this), mark, index, content, transform); }

  /** `fill` of a mark, with its pattern or gradient when asked. */
  protected fill(mark: WarChartMark, index: number): string { return fill(getChartElementHost(this), mark, index); }

  private defs(marks: WarChartMark[]) { return defs(getChartElementHost(this), marks); }

  private markFrom(event: Event): WarChartMark | undefined { return markFrom(getChartElementHost(this), event); }

  private tipAt(key: string, pinned = false): void { tipAt(getChartElementHost(this), key, pinned); }

  /** Shows the tooltip of a mark; `pinned` keeps it until Escape. */
  showTooltip(key: string, pinned = false): void { showTooltip(getChartElementHost(this), key, pinned); }

  hideTooltip(): void { hideTooltip(getChartElementHost(this)); }

  private over(event: Event): void { over(getChartElementHost(this), event); }

  private out(): void { out(getChartElementHost(this)); }

  protected activate(mark: WarChartMark, extend = false): void { activate(getChartElementHost(this), mark, extend); }

  private press(event: MouseEvent): void { press(getChartElementHost(this), event); }

  private menu(event: Event, mark: WarChartMark): void { menu(getChartElementHost(this), event, mark); }

  private key(event: KeyboardEvent): void { key(getChartElementHost(this), event); }

  private focused(event: Event): void { focused(getChartElementHost(this), event); }
}
