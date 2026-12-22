import {
  greyOf,
  alignGrey,
  classifyChanges,
  type WarImageAlignment,
  type WarImageChange,
} from './compare-tools.js';
import type {
  WarImageComparerOptions,
  WarImageComparerResult,
} from './image-diff.js';
import type { ImageComparerHost } from './image-comparer-host.js';

/** Compares the pixels of both images, on this device. */
export async function computeDifference(
  host: ImageComparerHost,
  options: WarImageComparerOptions & {
    width?: number;
    height?: number;
  },
): Promise<WarImageComparerResult | null> {
  const { width = 200, height = 125 } = options;
  try {
    const result = host.comparator
      ? await host.comparator(host.beforeSrc, host.afterSrc)
      : (await import('./image-diff.js')).diffPixels(
          await host.loadPixels(host.beforeSrc, width, height),
          await host.loadPixels(host.afterSrc, width, height),
          width,
          height,
          {
            threshold: host.threshold,
            tolerance: host.tolerance,
            ignore: host.ignore,
            ...options,
          },
        );
    host.result = result;
    host.speak(
      `${host.text('comparerScore', { score: host.format(result.score) })}. ${host.text('comparerRegions', { count: result.regions.length })}`,
      'minimal',
    );
    host.send('compare', result);
    return result;
  } catch (error) {
    host.fail(error);
    return null;
  }
}

/** Turns pixel boxes into fractions of the picture. */
function computeFractions(
  changes: WarImageChange[],
  width: number,
  height: number,
): WarImageChange[] {
  return changes.map((c) => ({
    ...c,
    x: c.x / width,
    y: c.y / height,
    width: c.width / width,
    height: c.height / height,
    ...(c.from
      ? {
          from: {
            x: c.from.x / width,
            y: c.from.y / height,
            width: c.from.width / width,
            height: c.from.height / height,
          },
        }
      : {}),
  }));
}

/**
 * Finds added, removed and moved parts by comparing the two images on this
 * device. Boxes are drawn on the picture; `textDiff()` covers text given by the host.
 */
export async function computeChanges(
  host: ImageComparerHost,
): Promise<WarImageChange[]> {
  try {
    const width = 200;
    const height = 125;
    const [{ diffPixels }, a, b] = await Promise.all([
      import('./image-diff.js'),
      host.loadPixels(host.beforeSrc, width, height),
      host.loadPixels(host.afterSrc, width, height),
    ]);
    const result = diffPixels(a, b, width, height, {
      threshold: host.threshold,
      tolerance: host.tolerance,
      ignore: host.ignore,
    });
    const changes = computeFractions(
      classifyChanges(a, b, width, result.regions),
      width,
      height,
    );
    host.changes = changes;
    host.send('changes', { changes });
    return changes;
  } catch (error) {
    host.fail(error);
    return [];
  }
}

/** Both images as grey pixels on the same small grid. */
async function loadGreyPair(host: ImageComparerHost, width = 64, height = 40) {
  const [a, b] = await Promise.all([
    host.loadPixels(host.beforeSrc, width, height),
    host.loadPixels(host.afterSrc, width, height),
  ]);
  return { a: greyOf(a), b: greyOf(b), width, height, rgbaA: a, rgbaB: b };
}

/**
 * Works out how to move and scale the second image over the first, applies
 * it, and reports a confidence from 0 to 1. Everything runs on this device.
 * Use `undoAlign()` to go back, or change `offsetX`, `offsetY` and `scale`.
 */
export async function computeAlignment(
  host: ImageComparerHost,
): Promise<WarImageAlignment | null> {
  try {
    const { a, b, width, height } = await loadGreyPair(host);
    const found = alignGrey(a, b, width, height);
    const stage = host.renderRoot.querySelector<HTMLElement>('.stage');
    const w = stage?.clientWidth || host.hostWidth || 600;
    const h = stage?.clientHeight || 375;
    host.alignment = {
      ...found,
      before: { x: host.offsetX, y: host.offsetY, scale: host.scale },
    };
    host.offsetX = found.dx * w;
    host.offsetY = found.dy * h;
    host.scale = found.scale;
    host.speak(
      host.text('comparerAligned', {
        confidence: Math.round(found.confidence * 100),
      }),
      'minimal',
    );
    host.send('align', found);
    return found;
  } catch (error) {
    host.fail(error);
    return null;
  }
}
