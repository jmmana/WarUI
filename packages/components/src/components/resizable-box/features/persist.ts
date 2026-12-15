import type {
  WarResizableBox,
  WarResizableBoxSize,
} from '../war-resizable-box.js';

interface Internals {
  chosen: WarResizableBoxSize | null;
}

/** Reads the size saved under `storageKey`. */
export function restore(host: WarResizableBox): void {
  try {
    const saved = JSON.parse(
      localStorage.getItem(`war-resizable-box:${host.storageKey}`) ?? 'null',
    ) as WarResizableBoxSize | null;
    if (
      saved &&
      Number.isFinite(saved.width) &&
      Number.isFinite(saved.height)
    )
      (host as unknown as Internals).chosen = {
        width: saved.width,
        height: saved.height,
      };
  } catch {
    // A broken saved value is ignored.
  }
}
