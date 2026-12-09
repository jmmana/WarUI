import type { WarSignaturePad } from './war-signature-pad.js';
import type { WarSignaturePadStroke } from './signature-model.js';

/** What each framework hands over to reach the element. */
export type WarSignaturePadHandle =
  | WarSignaturePad
  | { current: WarSignaturePad | null } // React ref
  | { nativeElement: WarSignaturePad } // Angular ElementRef
  | { value: WarSignaturePad | { $el: WarSignaturePad } | null } // Vue ref
  | { element: WarSignaturePad }; // Blazor ElementReference wrapper

export type WarSignaturePadFramework =
  'html' | 'react' | 'angular' | 'vue' | 'blazor';

export type WarSignaturePadAction =
  'draw' | 'undo' | 'redo' | 'clear' | 'accept';

/** Finds the pad behind a framework handle. */
export function resolveSignaturePad(
  handle: WarSignaturePadHandle,
): WarSignaturePad {
  if (typeof (handle as WarSignaturePad).addStroke === 'function')
    return handle as WarSignaturePad;
  const holder = handle as unknown as Record<string, unknown>;
  const inner =
    holder['current'] ??
    holder['nativeElement'] ??
    holder['element'] ??
    holder['value'] ??
    handle;
  const candidate = ((inner as Record<string, unknown> | null)?.['$el'] ??
    inner) as WarSignaturePad | null;
  if (!candidate || typeof candidate.addStroke !== 'function')
    throw new Error('The handle does not hold a WarSignaturePad');
  return candidate;
}

export interface WarSignaturePadTestUtils {
  framework: WarSignaturePadFramework;
  /** Replaces the ink and waits until the pad has drawn it. */
  setData(
    handle: WarSignaturePadHandle,
    strokes: readonly WarSignaturePadStroke[],
  ): Promise<void>;
  /** Does what a user would do; `draw` adds one stroke from the points. */
  interact(
    handle: WarSignaturePadHandle,
    action: WarSignaturePadAction,
    points?: readonly (readonly number[])[],
  ): Promise<void>;
  /** Plain snapshot of the pad. */
  read(handle: WarSignaturePadHandle): ReturnType<
    WarSignaturePad['getState']
  > & {
    value: string;
    accepted: boolean;
  };
}

/** Helpers that use only the public API, so tests need no internal selectors. */
export function warSignaturePadTestUtils(
  framework: WarSignaturePadFramework = 'html',
): WarSignaturePadTestUtils {
  return {
    framework,
    async setData(handle, strokes) {
      const pad = resolveSignaturePad(handle);
      pad.setStrokes(strokes);
      await pad.updateComplete;
    },
    async interact(
      handle,
      action,
      points = [
        [10, 10],
        [120, 60],
        [220, 30],
      ],
    ) {
      const pad = resolveSignaturePad(handle);
      if (action === 'draw') pad.addStroke(points);
      else if (action === 'undo') pad.undo();
      else if (action === 'redo') pad.redo();
      else if (action === 'clear') pad.clear();
      else pad.accept();
      await pad.updateComplete;
    },
    read(handle) {
      const pad = resolveSignaturePad(handle);
      return { ...pad.getState(), value: pad.value, accepted: pad.accepted };
    },
  };
}
