import { css } from 'lit';

/** The crop rectangle, its thirds and the dimmed outside. */
export const cropStyles = css`
  .clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    /* Guides sit on a photograph: the same light and dark in every theme. */
    color-scheme: light;
  }
  .shade {
    position: absolute;
    box-shadow: 0 0 0 100vmax
      var(
        --war-image-editor-mask,
        color-mix(in srgb, CanvasText 55%, transparent)
      );
  }
  .crop-box {
    position: absolute;
    box-sizing: border-box;
    color-scheme: light;
    border: 1px solid Canvas;
    outline: 1px solid color-mix(in srgb, CanvasText 60%, transparent);
    cursor: move;
    background:
      linear-gradient(color-mix(in srgb, Canvas 50%, transparent) 0 0) 33.33%
        0 / 1px 100% no-repeat,
      linear-gradient(color-mix(in srgb, Canvas 50%, transparent) 0 0) 66.66%
        0 / 1px 100% no-repeat,
      linear-gradient(color-mix(in srgb, Canvas 50%, transparent) 0 0) 0
        33.33% / 100% 1px no-repeat,
      linear-gradient(color-mix(in srgb, Canvas 50%, transparent) 0 0) 0
        66.66% / 100% 1px no-repeat;
  }
  .crop-box:focus-visible {
    outline: 3px solid var(--war-image-editor-accent, var(--war-color-primary));
  }
`;
