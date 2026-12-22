import { css } from 'lit';

/** The crop rectangle, its thirds and the dimmed outside. */
export const cropStyles = css`
  .clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .shade {
    position: absolute;
    box-shadow: 0 0 0 100vmax var(--war-image-editor-mask, rgb(0 0 0 / 55%));
  }
  .crop-box {
    position: absolute;
    box-sizing: border-box;
    border: 1px solid #fff;
    outline: 1px solid rgb(0 0 0 / 60%);
    cursor: move;
    background:
      linear-gradient(#ffffff80 0 0) 33.33% 0 / 1px 100% no-repeat,
      linear-gradient(#ffffff80 0 0) 66.66% 0 / 1px 100% no-repeat,
      linear-gradient(#ffffff80 0 0) 0 33.33% / 100% 1px no-repeat,
      linear-gradient(#ffffff80 0 0) 0 66.66% / 100% 1px no-repeat;
  }
  .crop-box:focus-visible {
    outline: 3px solid var(--war-image-editor-accent, var(--war-color-primary));
  }
`;
