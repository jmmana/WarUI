/** Uploads of WarFileUploader that outlive the page (Background Fetch). */

export interface WarFileUploaderBackgroundFetch {
  id: string;
  uploaded: number;
  uploadTotal: number;
  result: '' | 'success' | 'failure';
  addEventListener(type: 'progress', listener: () => void): void;
  abort(): Promise<boolean>;
}

export interface WarFileUploaderBackgroundRegistration {
  backgroundFetch?: {
    fetch(
      id: string,
      requests: Request[],
      options?: { title?: string; uploadTotal?: number },
    ): Promise<WarFileUploaderBackgroundFetch>;
    get(id: string): Promise<WarFileUploaderBackgroundFetch | undefined>;
    getIds(): Promise<string[]>;
  };
}

export const BACKGROUND_PREFIX = 'war-upload:';
export const BACKGROUND_CACHE = 'war-uploader-background';

/** Service worker that remembers results for the next visit. */
export const backgroundWorkerSource = `
const done = async (event, result) => {
  const cache = await caches.open('${BACKGROUND_CACHE}');
  await cache.put('/__war-upload/' + encodeURIComponent(event.registration.id),
    new Response(JSON.stringify({ result })));
};
self.addEventListener('backgroundfetchsuccess', (e) => e.waitUntil(done(e, 'success')));
self.addEventListener('backgroundfetchfail', (e) => e.waitUntil(done(e, 'failure')));
`;

export async function defaultRegistration(): Promise<
  WarFileUploaderBackgroundRegistration | undefined
> {
  const sw =
    typeof navigator === 'undefined' ? undefined : navigator.serviceWorker;
  // `ready` never settles without a registered worker.
  if (!sw || !(await sw.getRegistration())) return undefined;
  return (await sw.ready) as unknown as WarFileUploaderBackgroundRegistration;
}

/** Resolves when the browser finishes the transfer. */
export function follow(
  transfer: WarFileUploaderBackgroundFetch,
  onProgress: (percent: number) => void,
): Promise<'success' | 'failure'> {
  return new Promise((resolve) => {
    const check = (): void => {
      if (transfer.uploadTotal > 0)
        onProgress(
          Math.round((transfer.uploaded / transfer.uploadTotal) * 100),
        );
      if (transfer.result) resolve(transfer.result);
    };
    transfer.addEventListener('progress', check);
    check();
  });
}

/** Results the service worker stored while no page was open. */
export async function takeStoredResults(): Promise<
  { id: string; result: 'success' | 'failure' }[]
> {
  if (typeof caches === 'undefined') return [];
  const cache = await caches.open(BACKGROUND_CACHE);
  const out: { id: string; result: 'success' | 'failure' }[] = [];
  for (const key of await cache.keys()) {
    const body = (await (await cache.match(key))?.json()) as {
      result: 'success' | 'failure';
    };
    out.push({
      id: decodeURIComponent(key.url.split('/').pop() ?? ''),
      result: body.result,
    });
    await cache.delete(key);
  }
  return out;
}
