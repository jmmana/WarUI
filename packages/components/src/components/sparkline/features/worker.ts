/** Downsampling in a Web Worker. Loaded once `worker` is set. */
import {
  createDownsampleSource,
  getDownsampled,
  type WarSparklinePoint,
} from '../sparkline-core.js';
import type { WarSparklineProgressDetail } from '../sparkline-types.js';
import type { SparklineHost } from '../sparkline-host.js';

/** Downsamples one series off the main thread; the points arrive with a later update. */
export function createWorker(host: SparklineHost, order: number, points: WarSparklinePoint[], limit: number,): WarSparklinePoint[] {
  host.cancel();
  // The worker receives the same pure function, so both paths give equal results.
  const source = `${createDownsampleSource()}onmessage=(e)=>{const{points,max,method}=e.data;postMessage({done:0});const out=run(points,max,method);postMessage({done:1,out})}`;
  const url = URL.createObjectURL(
    new Blob([source], { type: 'text/javascript' }),
  );
  const worker = new Worker(url);
  let finish = () => {};
  const whenDone = new Promise<void>((resolve) => (finish = resolve));
  host.job = { worker, url, done: finish };
  host.working = whenDone;
  worker.onmessage = (event: MessageEvent) => {
    const { done, out } = event.data as {
      done: number;
      out?: WarSparklinePoint[];
    };
    host.emit<WarSparklineProgressDetail>('progress', { done, total: 1 });
    if (!out) return;
    host.workerPoints.set(order, out);
    host.cancel();
    host.requestUpdate('data');
  };
  worker.onerror = () => {
    host.workerPoints.set(
      order,
      getDownsampled(points, limit, host.downsampleMethod),
    );
    host.cancel();
    host.requestUpdate('data');
  };
  worker.postMessage({
    points: points.map((p) => ({ ...p, raw: null })),
    max: limit,
    method: host.downsampleMethod,
  });
  return [];
}
