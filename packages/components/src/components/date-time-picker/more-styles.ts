import { css } from 'lit';

export const extraPickerStyles = css`
  [part='arrow'] {
    position: absolute;
    inline-size: 8px;
    block-size: 8px;
    background: inherit;
    transform: rotate(45deg);
  }
  [part='popup'][data-placement^='bottom'] [part='arrow'] {
    inset-block-start: -4px;
  }
  [part='popup'][data-placement^='top'] [part='arrow'] {
    inset-block-end: -4px;
  }
  [part='discard'] {
    display: flex;
    gap: 8px;
    padding: 8px;
  }
  [part='popup'][data-modal],
  [part='popup'][data-backdrop] {
    box-shadow: 0 0 0 100vmax
      color-mix(in srgb, var(--war-color-on-surface) 40%, transparent);
  }
  [part='arrow'] {
    position: absolute;
    inline-size: var(--_arrow-size, 8px);
    block-size: var(--_arrow-size, 8px);
    background: inherit;
    border: inherit;
    rotate: 45deg;
  }
  [part='popup'][data-placement^='bottom'] > [part='arrow'] {
    inset-block-start: calc(var(--_arrow-size, 8px) / -2);
  }
  [part='popup'][data-placement^='top'] > [part='arrow'] {
    inset-block-end: calc(var(--_arrow-size, 8px) / -2);
  }
  @media (prefers-reduced-motion: no-preference) {
    [part='popup'][data-animation] {
      animation: dtp-fade 150ms ease-out;
    }
    [part='popup'][data-animation='scale'] {
      animation-name: dtp-scale;
    }
    [part='popup'][data-animation='slide'] {
      animation-name: dtp-slide;
    }
  }
  @keyframes dtp-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes dtp-scale {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
  }
  @keyframes dtp-slide {
    from {
      opacity: 0;
      translate: 0 -8px;
    }
  }
`;
