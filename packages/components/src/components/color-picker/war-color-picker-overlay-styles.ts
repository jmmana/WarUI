export const css = `
  .overlay.modal,
  .overlay.bottom-sheet {
    z-index: calc(var(--war-overlay-z-index, 1000) + 1);
  }
  .overlay.modal {
    inset: 50% auto auto 50%;
    transform: translate(-50%, -50%);
  }
  .overlay.bottom-sheet {
    inset: auto 0 0 0;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    padding-bottom: calc(
      var(--war-color-picker-gap, 12px) + env(safe-area-inset-bottom, 0px)
    );
    animation: war-color-picker-slide 200ms ease-out;
  }
  .overlay[data-sheet-height='half'] {
    min-height: 50vh;
  }
  .overlay[data-sheet-height='full'] {
    min-height: calc(100vh - 16px);
  }
  .grab {
    display: flex;
    justify-content: center;
    touch-action: none;
  }
  .grab button {
    width: 48px;
    height: 24px;
    border: 0;
    background: var(--war-color-border);
    border-radius: 12px;
  }
  @keyframes war-color-picker-slide {
    from {
      transform: translateY(100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .overlay.bottom-sheet {
      animation: none;
    }
  }
`;
