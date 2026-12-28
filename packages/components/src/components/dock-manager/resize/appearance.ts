import { css } from 'lit';

/** The looks a splitter may set in its split's `splitters` list. */
export interface SplitterLooks {
  size?: number;
  hitAreaSize?: number;
  touchHitAreaSize?: number;
  touchActivation?: 'immediate' | 'longPress';
  longPressDelay?: number;
}

/** Sets the thickness, the grab areas and the touch mode of one splitter. */
export function syncAppearance(sash: HTMLElement, looks: SplitterLooks): void {
  const set = (name: string, value: number | undefined): void => {
    if (value === undefined) sash.style.removeProperty(name);
    else sash.style.setProperty(name, `${value}px`);
  };
  sash.style.flexBasis = looks.size === undefined ? '' : `${looks.size}px`;
  set('--_hit', looks.hitAreaSize);
  set('--_touch-hit', looks.touchHitAreaSize);
  sash.style.touchAction = looks.touchActivation === 'longPress' ? 'auto' : '';
}

export const appearanceStyles = css`
  .sash {
    position: relative;
    background: var(--war-splitter-color, var(--_line));
  }
  /* The grab area: wider than the line, and takes no room in the layout. */
  .sash::after {
    content: '';
    position: absolute;
    z-index: 1;
    inset-block: 0;
    inset-inline: min(0px, calc((100% - var(--_hit, 0px)) / 2));
  }
  .sash[aria-orientation='horizontal']::after {
    inset-inline: 0;
    inset-block: min(0px, calc((100% - var(--_hit, 0px)) / 2));
  }
  @media (pointer: coarse) {
    .sash::after {
      inset-inline: min(0px, calc((100% - var(--_touch-hit, 24px)) / 2));
    }
    .sash[aria-orientation='horizontal']::after {
      inset-inline: 0;
      inset-block: min(0px, calc((100% - var(--_touch-hit, 24px)) / 2));
    }
  }
  .sash:hover {
    background: var(--war-splitter-hover-color, var(--_active));
    transition: background-color 0s linear var(--war-splitter-hover-delay, 0s);
  }
  .sash:focus-visible {
    background: var(--_active);
    outline: 2px solid var(--_active);
  }
  .sash[data-linked-active] {
    background: var(--war-splitter-hover-color, var(--_active));
  }
  .sash[data-ghost] {
    z-index: 2;
    opacity: 0.6;
    background: var(--war-splitter-ghost-color, var(--_active));
  }
  .sash[data-snapped] {
    box-shadow: 0 0 0 2px var(--_active);
  }
  @media (forced-colors: active) {
    .sash {
      background: CanvasText;
    }
    .sash[data-ghost] {
      background: Highlight;
    }
  }
`;
