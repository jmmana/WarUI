/**
 * Touch target (`hit-area`, `hit-area-pointer` or the provider value): a
 * minimum target independent of the visual size, and an overlap check.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import {
  emitDevWarning,
  getButtonBase,
  isButtonDevelopment,
  applyEnumFallback,
  setBaseStyles,
} from '../button-host.js';
import {
  BUTTON_HIT_AREA_POINTERS,
  parseLengthApproxPx,
  resolveHitAreaLength,
} from '../button-layout.js';
import { getLayoutValue } from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-hit-area='always']::after {
      content: '';
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      transform: translate(-50%, -50%);
      min-inline-size: max(100%, var(--_btn-hit-area, 0px));
      min-block-size: max(100%, var(--_btn-hit-area, 0px));
      border-radius: inherit;
      background: transparent;
      pointer-events: auto;
    }

    @media (pointer: coarse) {
      [part='base'][data-hit-area='coarse']::after {
        content: '';
        position: absolute;
        inset-block-start: 50%;
        inset-inline-start: 50%;
        transform: translate(-50%, -50%);
        min-inline-size: max(100%, var(--_btn-hit-area, 0px));
        min-block-size: max(100%, var(--_btn-hit-area, 0px));
        border-radius: inherit;
        background: transparent;
        pointer-events: auto;
      }
    }

    :host([data-pointer='coarse']) [part='base'][data-hit-area='coarse']::after {
      content: '';
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      transform: translate(-50%, -50%);
      min-inline-size: max(100%, var(--_btn-hit-area, 0px));
      min-block-size: max(100%, var(--_btn-hit-area, 0px));
      border-radius: inherit;
      background: transparent;
      pointer-events: auto;
    }
  }
`;

/** Warns when the extended target overlaps an adjacent war-button. */
export function emitHitAreaOverlapWarning(host: WarButton, size: number): void {
  const parent = host.parentElement;
  if (!isButtonDevelopment(host) || !host.isConnected || !parent) return;
  const box = (element: Element, extra: number) => {
    const rect = element.getBoundingClientRect();
    return {
      empty: rect.width === 0 && rect.height === 0,
      width: Math.max(rect.width, extra),
      height: Math.max(rect.height, extra),
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  };
  const own = box(host, size);
  if (own.empty) return;
  for (const sibling of parent.children) {
    if (sibling === host || sibling.localName !== 'war-button') continue;
    const other = box(
      sibling,
      parseLengthApproxPx(
        resolveHitAreaLength((sibling as WarButton).hitArea),
      ) ?? 0,
    );
    if (
      other.empty ||
      Math.abs(own.x - other.x) >= (own.width + other.width) / 2 - 0.5 ||
      Math.abs(own.y - other.y) >= (own.height + other.height) / 2 - 0.5
    )
      continue;
    emitDevWarning(
      host,
      {
        code: 'hit-area-overlap',
        prop: 'hitArea',
        value: String(host.hitArea),
        suggestion: 'increase spacing between adjacent buttons',
        message:
          'extended hit-area overlaps an adjacent war-button; add gap or reduce hit-area.',
      },
      `hit-overlap:${size}`,
    );
    return;
  }
}

/** Repairs the pointer mode and writes the hit-area mark and length. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      if (host.hitAreaPointer !== undefined)
        applyEnumFallback(host, changed, 'hitAreaPointer', BUTTON_HIT_AREA_POINTERS, 'always');
    },
    updated() {
      const length = resolveHitAreaLength(getLayoutValue(host, 'hitArea'));
      setAttributeValue(
        getButtonBase(host),
        'data-hit-area',
        length
          ? String(getLayoutValue(host, 'hitAreaPointer') ?? 'always')
          : undefined,
      );
      setBaseStyles(host, 'hitArea', { '--_btn-hit-area': length });
      const size = parseLengthApproxPx(length);
      if (size && size > 0) emitHitAreaOverlapWarning(host, size);
    },
  };
}
