import { css } from 'lit';

export const stepperConnectorStyles = css`
  .connector {
    flex: 1 1 1.5rem;
    min-inline-size: 1rem;
    block-size: var(--war-stepper-connector-size, 2px);
    background: linear-gradient(
      to right,
      var(--_fill) calc(var(--_c, 0) * 1%),
      var(--_line) 0
    );
    transition: background var(--_ms) var(--_ease);
  }
  [dir='rtl'] .connector {
    background: linear-gradient(
      to left,
      var(--_fill) calc(var(--_c, 0) * 1%),
      var(--_line) 0
    );
  }
  [data-orientation='vertical'] .connector {
    flex: 0 0 auto;
    min-block-size: 1rem;
    inline-size: var(--war-stepper-connector-size, 2px);
    min-inline-size: 0;
    margin-inline-start: calc(var(--_dot) / 2 + 0.25rem);
    block-size: auto;
    background: linear-gradient(
      to bottom,
      var(--_fill) calc(var(--_c, 0) * 1%),
      var(--_line) 0
    );
  }
  [data-connector='dashed'] .connector {
    -webkit-mask: repeating-linear-gradient(
      90deg,
      var(--_text) 0 6px,
      transparent 0 10px
    );
    mask: repeating-linear-gradient(
      90deg,
      var(--_text) 0 6px,
      transparent 0 10px
    );
  }
  [data-connector='none'] .connector {
    visibility: hidden;
  }
  [data-variant='compact'] {
    --_dot: 1.4rem;
  }
  [data-variant='compact'] .sub,
  [data-variant='dot'] .sub {
    display: none;
  }
  [data-variant='dot'] {
    --_dot: 0.75rem;
  }
  [data-variant='dot'] .marker > .glyph {
    display: none;
  }
  [data-variant='segmented'] li {
    flex: 1 1 0;
  }
  [data-variant='segmented'] .header {
    flex: 1;
    justify-content: center;
    border-block-end: 4px solid var(--_line);
    border-radius: 0;
  }
  [data-variant='segmented'] [data-status='completed'] > .header,
  [data-variant='segmented'] [data-status='active'] > .header {
    border-block-end-color: var(--_fill);
  }
  [data-variant='segmented'] .connector,
  [data-variant='segmented'] .marker {
    display: none;
  }
  [data-size='sm'] {
    --_dot: 1.5rem;
    font-size: 0.875em;
  }
  [data-size='lg'] {
    --_dot: 2.75rem;
  }
`;
