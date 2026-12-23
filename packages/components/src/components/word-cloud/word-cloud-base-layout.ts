import { isAwaitingChunk } from '../chart-kit/chart-pending.js';
import { placeWords, anglesFor } from './word-layout.js';
import type { WordInput, WordLayoutOptions } from './word-layout-types.js';
import type { WarWordCloudWord } from './word-cloud-types.js';
import { CURSIVE_SCRIPT } from './word-cloud-palettes.js';
import { createTextMeasurer } from './word-text-measure.js';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { type SVGTemplateResult, svg } from 'lit';
import { getWordCloudHost } from './word-cloud-host.js';
import { WarWordCloudBaseApi } from './word-cloud-base-api.js';

/** Layout planning and drawing of the word cloud. */
export abstract class WarWordCloudBaseLayout extends WarWordCloudBaseApi {
  private setPlacements(): void {
    // Nothing is placed, so nothing shows, until the colours asked for can be right.
    if (isAwaitingChunk(this, this.enforceContrast || this.palette !== 'default'))
      return;
    const host = getWordCloudHost(this);
    const box = this.box();
    const marks = this.visible();
    const family = this.fontFamily || 'system-ui, sans-serif';
    const signature = this.getLayoutSignature(marks, box, family);
    if (signature === host.signature) return;
    host.signature = signature;
    const clusters =
      this.layoutMode === 'clustered' ? host.categories.length : 1;
    const placed = placeWords(
      this.getLayoutWords(marks),
      this.getLayoutOptions(box, clusters, family),
    );
    host.placements = new Map(placed.map((p) => [p.key, p]));
    host.stats.placed = placed.filter((p) => p.placed).length;
    host.stats.unplaced = placed.length - host.stats.placed;
    host.layoutDone = true;
  }
  private getLayoutSignature(
    marks: WarChartMark[],
    box: ChartBox,
    family: string,
  ): string {
    return JSON.stringify([
      marks.map((m) => [m.key, m.value, m.series]),
      box,
      this.shape,
      this.spiral,
      this.padding,
      this.collisionMode,
      this.density,
      this.seed,
      this.minFontSize,
      this.maxFontSize,
      this.fontSizeStep,
      this.scale,
      this.rotationMode,
      this.angles,
      this.rotationProbability,
      this.lineHeight,
      this.overflowStrategy,
      this.centerX,
      this.centerY,
      this.anchorWord,
      this.layoutMode,
      this.direction,
      family,
      this.maxFontWeight,
      this.showDelta,
    ]);
  }
  private getLayoutWords(marks: WarChartMark[]): WordInput[] {
    const host = getWordCloudHost(this);
    return marks.map((m) => {
      const w = m.raw as WarWordCloudWord;
      return {
        key: m.key,
        text: m.label,
        value: m.value,
        cluster: Math.max(0, host.categories.indexOf(w.category ?? '')),
        upright: CURSIVE_SCRIPT.test(m.label),
        extra: this.showDelta && w.delta ? this.minFontSize : 0,
      };
    });
  }
  private getLayoutOptions(
    box: ChartBox,
    clusters: number,
    family: string,
  ): WordLayoutOptions {
    const host = getWordCloudHost(this);
    return {
      width: box.width,
      height: box.height,
      shape: this.shape,
      spiral: this.spiral,
      collisionMode: this.collisionMode,
      padding: Math.max(
        0,
        this.padding +
          (this.density === 'compact'
            ? -1
            : this.density === 'comfortable'
              ? 4
              : 0),
      ),
      seed: this.seed,
      minFontSize: this.minFontSize,
      maxFontSize: this.maxFontSize,
      fontSizeStep: this.fontSizeStep,
      scale: this.scale,
      angles: anglesFor(this.rotationMode, this.angles),
      rotationProbability:
        this.rotationMode === 'horizontal'
          ? 0
          : this.rotationMode === 'vertical'
            ? 1
            : this.rotationProbability,
      lineHeight: this.lineHeight,
      overflow: this.overflowStrategy,
      centerX: this.centerX,
      centerY: this.centerY,
      anchor: host.fold(this.anchorWord),
      clusters,
      rtl: this.direction === 'rtl',
      measure: createTextMeasurer(family, this.maxFontWeight),
    };
  }
  private box(): ChartBox {
    return this.plotBox();
  }
  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const host = getWordCloudHost(this);
    const values = marks.map((m) => m.value);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, max);
    const family = this.fontFamily || undefined;
    return [
      svg`<clipPath id="${this.uid}-clip"><rect width=${box.width} height=${box.height}></rect></clipPath>`,
      svg`<g clip-path=${this.overflowStrategy === 'clip' ? `url(#${this.uid}-clip)` : ''}>${marks.flatMap(
        (mark, i) => {
          const p = host.placements.get(mark.key);
          if (!p?.placed) return [];
          const w = mark.raw as WarWordCloudWord;
          const weight = Math.round(
            this.minFontWeight +
              ((mark.value - min) / (max - min || 1)) *
                (this.maxFontWeight - this.minFontWeight),
          );
          const arrow =
            this.showDelta && w.delta ? (w.delta > 0 ? ' ▲' : ' ▼') : '';
          const badge = this.wordDecorator?.(w) ?? '';
          return [
            this.mark(
              mark,
              i,
              svg`<text class="shape word" part="word" text-anchor="middle" dominant-baseline="central"
              style="font-size:${p.size}px;font-weight:${weight};fill:${this.fill(mark, i)};${family ? `font-family:${family};` : ''}"
              >${mark.label}${arrow ? svg`<tspan style="fill:${(w.delta ?? 0) > 0 ? 'var(--war-color-success)' : 'var(--war-color-danger)'};font-size:0.6em" aria-hidden="true">${arrow}</tspan>` : ''}${badge ? svg`<tspan style="font-size:0.55em;opacity:.7" aria-hidden="true"> ${badge}</tspan>` : ''}</text>`,
              `translate(${Math.round(p.x * 10) / 10} ${Math.round(p.y * 10) / 10}) rotate(${p.angle})`,
            ),
          ];
        },
      )}</g>`,
    ];
  }
}
