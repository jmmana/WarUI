import { css } from 'lit';

export const stepperPanelStyles = css`
  .mobile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }
  .dots {
    display: flex;
    gap: 0.4rem;
  }
  .dots i {
    inline-size: 0.6rem;
    block-size: 0.6rem;
    border-radius: 50%;
    background: var(--_line);
  }
  .dots i[data-on] {
    background: var(--_fill);
    transform: scale(1.3);
  }
  .bar {
    inline-size: 100%;
    block-size: 0.4rem;
    border-radius: 999px;
    background: var(--_line);
    overflow: hidden;
  }
  .bar > span {
    display: block;
    block-size: 100%;
    background: var(--_fill);
    transition: inline-size var(--_ms) var(--_ease);
  }
  .panels {
    flex: 1;
    min-inline-size: 0;
    position: relative;
    overflow: hidden;
    touch-action: pan-y;
    transition: block-size var(--_ms) var(--_ease);
  }
  .panel {
    padding: var(--war-stepper-panel-padding, 0.75rem);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    translate: var(--_over, 0) 0;
  }
  .panel[hidden] {
    display: none;
  }
  [data-transition='fade'] .panel:not([hidden]) {
    animation: fade var(--_ms) var(--_ease);
  }
  [data-transition='slide'] .panel:not([hidden]) {
    animation: forward var(--_ms) var(--_ease);
  }
  [data-transition='slide'][data-direction='back'] .panel:not([hidden]),
  [data-transition='slide'][dir='rtl'] .panel:not([hidden]) {
    animation-name: backward;
  }
  [data-transition='slide'][dir='rtl'][data-direction='back']
    .panel:not([hidden]) {
    animation-name: forward;
  }
  [data-transition='collapse'] .panel:not([hidden]) {
    animation: open var(--_ms) var(--_ease);
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes forward {
    from {
      transform: translateX(40%);
      opacity: 0;
    }
  }
  @keyframes backward {
    from {
      transform: translateX(-40%);
      opacity: 0;
    }
  }
  @keyframes open {
    from {
      clip-path: inset(0 0 100% 0);
    }
  }
`;
