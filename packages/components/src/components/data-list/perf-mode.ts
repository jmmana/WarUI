export type WarDataListPerfMode = 'full' | 'balanced' | 'lite';


export function choosePerfMode(device: {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  saveData?: boolean;
  fps?: number;
}): WarDataListPerfMode {
  if (device.saveData) return 'lite';
  if ((device.deviceMemory ?? 8) <= 2 || (device.hardwareConcurrency ?? 8) <= 2)
    return 'lite';
  if ((device.fps ?? 60) < 30) return 'lite';
  if ((device.deviceMemory ?? 8) <= 4 || (device.fps ?? 60) < 50)
    return 'balanced';
  return 'full';
}


export const PERF_MODE_SETTINGS: Record<
  WarDataListPerfMode,
  { overscan: number; animations: boolean; images: 'eager' | 'lazy' }
> = {
  full: { overscan: 8, animations: true, images: 'lazy' },
  balanced: { overscan: 4, animations: true, images: 'lazy' },
  lite: { overscan: 2, animations: false, images: 'lazy' },
};


/** Whether an element at `top` should load its image given the viewport and a margin. */
export function shouldLoadImage(
  top: number,
  height: number,
  viewportHeight: number,
  margin = 200,
): boolean {
  return top + height >= -margin && top <= viewportHeight + margin;
}


// ----------------------------------------------------------------------- ssr

export function ssrWindow<T>(items: readonly T[], count: number): T[] {
  return items.slice(0, Math.max(0, count));
}


export function hydrationSignature<T>(
  items: readonly T[],
  getKey: (item: T) => string | number,
  count = items.length,
): string {
  return items.slice(0, count).map(getKey).join('|');
}


export function hydrationMismatch(
  server: string,
  client: string,
): { mismatch: boolean; firstDifference: number } {
  if (server === client) return { mismatch: false, firstDifference: -1 };
  const a = server.split('|');
  const b = client.split('|');
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++)
    if (a[i] !== b[i]) return { mismatch: true, firstDifference: i };
  return { mismatch: true, firstDifference: 0 };
}
