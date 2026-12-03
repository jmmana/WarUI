import { css, html } from 'lit';
import type { SpinnerContext } from './spinner-shared.js';

/** Built-in frame sets, selectable through the `frames` attribute. */
export const FRAME_SETS: Readonly<Record<string, readonly string[]>> = {
  braille: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  line: ['-', '\\', '|', '/'],
  arc: ['◜', '◠', '◝', '◞', '◡', '◟'],
  bounce: ['⠁', '⠂', '⠄', '⠂'],
};

export const DEFAULT_FRAME_SET = 'braille';

export const textStyles = css`
  .frames {
    display: inline-grid;
    font-family: var(--war-font-family-mono, monospace);
    font-size: var(--war-spinner-size);
    line-height: 1;
  }
  .frames .frame {
    grid-area: 1 / 1;
    text-align: center;
    visibility: hidden;
  }
  .frames .frame[data-active] {
    visibility: visible;
  }
`;

/** Resolves the `frames` value (set name, `a|b|c` list or array) into a non-empty list. */
export function resolveFrames(value: unknown): readonly string[] {
  const fallback = FRAME_SETS[DEFAULT_FRAME_SET] as readonly string[];
  let frames: readonly string[] = [];
  if (Array.isArray(value)) {
    frames = value.filter((item): item is string => typeof item === 'string');
  } else if (typeof value === 'string' && value.trim() !== '') {
    frames = Object.hasOwn(FRAME_SETS, value.trim())
      ? (FRAME_SETS[value.trim()] ?? [])
      : value.split('|');
  }
  frames = frames.filter((frame) => frame !== '');
  return frames.length ? frames : fallback;
}

/**
 * Text frames. Every frame occupies the same grid cell, so the box is as wide
 * as the widest frame and never changes while the frames cycle.
 */
export function renderText(ctx: SpinnerContext) {
  return html`<span part="frames indicator" class="frames" aria-hidden="true">
    ${ctx.frames.map(
      (frame, index) =>
        html`<span class="frame" ?data-active=${index === ctx.frame}
          >${frame}</span
        >`,
    )}
  </span>`;
}
