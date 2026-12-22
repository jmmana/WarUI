import { loadFeature } from '../../base/features.js';
import type * as Tools from './features/tools.js';
import type {
  WarImageComparerOptions,
  WarImageComparerResult,
} from './image-diff.js';
import type { WarImageComparerNote } from './image-comparer-types.js';
import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseDiagnostics } from './image-comparer-base-diagnostics.js';

/** Comparison, reports, notes, state and default keys of the image comparer. */
export abstract class ImageComparerBaseCompare extends ImageComparerBaseDiagnostics {
  /** Compares the pixels of both images, on this device. */
  async compare(
    options: WarImageComparerOptions & {
      width?: number;
      height?: number;
    } = {},
  ): Promise<WarImageComparerResult | null> {
    const tools = await loadFeature<typeof Tools>(this, 'tools');
    return tools!.computeDifference(getImageComparerHost(this), options);
  }

  /** The result and the settings that produced it. */
  report(): string {
    const host = getImageComparerHost(this);
    return JSON.stringify({
      before: host.beforeSrc.slice(0, 80),
      after: host.afterSrc.slice(0, 80),
      threshold: host.threshold,
      tolerance: host.tolerance,
      ignore: host.ignore,
      result: host.result,
      notes: host.notes,
    });
  }

  addNote(note: WarImageComparerNote): void {
    const host = getImageComparerHost(this);
    host.notes = [...host.notes, note];
  }

  /** Distance between the two measuring points, in screen pixels. */
  get distance(): number | null {
    const host = getImageComparerHost(this);
    const [a, b] = host.points;
    return a && b ? Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])) : null;
  }

  async toggleFullscreen(): Promise<void> {
    const doc = this.ownerDocument;
    if (doc.fullscreenElement) await doc.exitFullscreen();
    else await this.requestFullscreen?.().catch(() => {});
  }

  download(side: 'before' | 'after' = 'after'): void {
    const link = this.ownerDocument.createElement('a');
    link.href = getImageComparerHost(this)[`${side}Src`];
    link.download = side;
    link.click();
  }

  getState() {
    const host = getImageComparerHost(this);
    return {
      position: host.position,
      mode: host.mode,
      ...host.view,
      index: host.index,
      score: host.result?.score ?? null,
    };
  }

  private name(side: 'before' | 'after'): string {
    const host = getImageComparerHost(this);
    return side === 'before'
      ? host.beforeLabel || this.text('comparerBefore')
      : host.afterLabel || this.text('comparerAfter');
  }

  override asText(): string[] {
    const host = getImageComparerHost(this);
    if (!host.beforeSrc && !host.afterSrc) return [];
    const lines = [this.name('before'), this.name('after'), this.valueText()];
    if (host.result)
      lines.push(
        this.text('comparerScore', { score: this.format(host.result.score) }),
        ...host.result.regions.map(
          (r) => `${r.x}, ${r.y}: ${r.width} × ${r.height}`,
        ),
      );
    return lines;
  }

  private valueText(): string {
    const host = getImageComparerHost(this);
    return this.text('comparerValue', {
      percent: this.format(Math.round(host.position)),
      name: this.name('before'),
    });
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('comparerKeyMove'),
      'Page Up, Page Down': this.text('comparerKeyBig'),
      'Home, End': this.text('comparerKeyEnds'),
      Space: this.text('comparerKeyToggle'),
    };
  }
}
