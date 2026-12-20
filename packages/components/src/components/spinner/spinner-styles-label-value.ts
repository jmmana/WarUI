import { css } from 'lit';

/** label value rules of the spinner component. */
export const SPINNER_LABEL_VALUE_STYLES = css`
  .label {
    min-inline-size: 0;
    font-family: var(--war-spinner-label-font, var(--war-font-sans, inherit));
    font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
    color: var(--war-spinner-label-color, var(--war-color-on-surface));
    overflow-wrap: anywhere;
    text-align: start;
    unicode-bidi: plaintext;
    font-variant-numeric: tabular-nums;
  }
  .label,
  .message {
    line-height: 1.35;
  }
  .label:is(:lang(ar), :lang(he), :lang(ja), :lang(zh), :lang(ko)),
  .message:is(:lang(ar), :lang(he), :lang(ja), :lang(zh), :lang(ko)) {
    line-height: 1.55;
  }
  .label bdi {
    unicode-bidi: isolate;
  }
  .unit.top .label,
  .unit.bottom .label {
    text-align: center;
  }
  .stage[data-easing] .ring.turning,
  .stage[data-easing] .artwork.rotate {
    animation-timing-function: var(--war-spinner-easing);
  }
  .stage {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
    clip-path: inset(50%);
  }
  .value {
    font-family: var(--war-spinner-label-font, var(--war-font-sans, inherit));
    font-size: var(--war-font-size-sm);
    font-variant-numeric: tabular-nums;
    color: var(--war-spinner-label-color, var(--war-color-on-surface));
    overflow-wrap: anywhere;
  }
  .value.center {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 18%;
    overflow: hidden;
    text-align: center;
    line-height: 1.1;
    font-size: calc(
      var(--war-spinner-size) * 0.26 * var(--war-spinner-value-scale, 1)
    );
  }
  :host([size='xs']) .value.center {
    display: none;
  }
`;
