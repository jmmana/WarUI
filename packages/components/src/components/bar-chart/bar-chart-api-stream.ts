// Public methods: stream.
import { BarChartApiData } from './bar-chart-api-data.js';
import type { WarBarChartBufferInfo, WarBarChartRecord, WarBarChartSnapshot } from './bar-chart-stream-types.js';
import { getPendingFeatures } from '../../base/paint-features.js';
import { PAINT_FEATURES } from './bar-chart-feature-gate.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: stream. */
export class BarChartApiStream extends BarChartApiData {
  /** Adds one record, or a batch committed with a single render. */
  appendData(records: WarBarChartRecord | WarBarChartRecord[]): void {
    const chart = this as unknown as BarChartHost;
    chart.live.append(records);
  }

  shiftData(count?: number): WarBarChartRecord[] {
    const chart = this as unknown as BarChartHost;
    return chart.live.shift(count);
  }

  updateValues(
    changes: WarBarChartRecord[],
    mode?: 'set' | 'increment',
  ): number {
    const chart = this as unknown as BarChartHost;
    return chart.live.update(changes, mode);
  }

  /** Renders pending live data now. */
  flush(): void {
    const chart = this as unknown as BarChartHost;
    if (this.streaming || this.liveRender || this.race) chart.live.flush();
    // A first paint held for a lazy feature is left to run when the feature arrives.
    if (this.isUpdatePending && (this.hasUpdated || !getPendingFeatures(this, PAINT_FEATURES, chart.failedParts).length))
      this.performUpdate();
  }

  pause(): void {
    const chart = this as unknown as BarChartHost;
    chart.live.pause();
  }

  resume(): void {
    const chart = this as unknown as BarChartHost;
    chart.live.resume();
  }

  isPaused(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.live.paused;
  }

  getBufferInfo(): WarBarChartBufferInfo {
    const chart = this as unknown as BarChartHost;
    return chart.live.bufferInfo();
  }

  getLastUpdateTime(): number {
    const chart = this as unknown as BarChartHost;
    return chart.live.lastUpdateTime();
  }

  getSnapshot(source?: 'rendered' | 'latest'): WarBarChartSnapshot {
    const chart = this as unknown as BarChartHost;
    return chart.live.snapshot(source);
  }

  setFrames(frames: WarBarChartRecord[][]): void {
    const chart = this as unknown as BarChartHost;
    chart.live.setFrames(frames);
  }

  seekToFrame(index: number): void {
    const chart = this as unknown as BarChartHost;
    chart.live.seek(index);
  }

  play(): void {
    const chart = this as unknown as BarChartHost;
    chart.live.play();
  }

  stopPlayback(): void {
    const chart = this as unknown as BarChartHost;
    chart.live.stop();
  }

  connectSource(): void {
    const chart = this as unknown as BarChartHost;
    chart.live.connect();
  }

  disconnectSource(): void {
    const chart = this as unknown as BarChartHost;
    chart.live.disconnect();
  }
}
