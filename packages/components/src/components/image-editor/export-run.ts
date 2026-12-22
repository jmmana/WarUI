/** Runs an export in a worker when the browser allows it, else here. */
import { createExport, type Encoded, type ExportJob } from './export-encode.js';

type Answer = { result?: Encoded; error?: string };

const canUseWorker = () =>
  typeof Worker === 'function' &&
  typeof OffscreenCanvas === 'function' &&
  typeof createImageBitmap === 'function';

/** `undefined` when the worker could not start; rejects when the job failed. */
async function handleInWorker(
  source: CanvasImageSource,
  job: ExportJob,
): Promise<Encoded | undefined> {
  let worker: Worker;
  let bitmap: ImageBitmap;
  try {
    worker = new Worker(new URL('./export-worker.js', import.meta.url), {
      type: 'module',
    });
    bitmap = await createImageBitmap(source as ImageBitmapSource);
  } catch {
    return undefined;
  }
  const answer = await new Promise<Answer | undefined>((resolve) => {
    worker.onmessage = (event: MessageEvent<Answer>) => resolve(event.data);
    worker.onerror = (event) => {
      event.preventDefault();
      resolve(undefined);
    };
    worker.postMessage({ ...job, bitmap }, [bitmap]);
  });
  worker.terminate();
  if (answer?.error) throw new Error(answer.error);
  return answer?.result;
}

/** Full-size render and encoding of one job. */
export async function handleExport(
  source: CanvasImageSource,
  job: ExportJob,
): Promise<Encoded & { worker: boolean }> {
  const done = canUseWorker() ? await handleInWorker(source, job) : undefined;
  return done
    ? { ...done, worker: true }
    : { ...(await createExport(source, job)), worker: false };
}
