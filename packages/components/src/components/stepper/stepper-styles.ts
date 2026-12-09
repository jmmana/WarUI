import { css } from 'lit';

export const stepperStyles = css`
  :host {
    display: block;
    --_dot: var(--war-stepper-marker-size, 2rem);
    --_line: var(--war-stepper-connector-color, var(--_border));
    --_fill: var(--war-stepper-connector-active-color, var(--_accent));
    --_done: var(--war-stepper-completed-color, var(--war-color-success));
    --_bad: var(--war-stepper-error-color, var(--war-color-danger));
    --_warn: var(--war-stepper-warning-color, var(--war-color-warning));
    --_ms: var(--war-stepper-duration, 0.25s);
    --_ease: var(--war-stepper-easing, ease);
  }
  :host([hidden]) {
    display: none;
  }
  .root {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
  }
  .root[data-orientation='vertical']:not([data-inline]) {
    flex-direction: row;
  }
  ol {
    display: flex;
    margin: 0;
    padding: 0;
    list-style: none;
    gap: 0.25rem;
    min-inline-size: 0;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  [data-orientation='vertical'] > ol {
    flex-direction: column;
    overflow: visible;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    flex: 1 0 auto;
    min-inline-size: 0;
  }
  li:last-child {
    flex-grow: 0;
  }
  [data-orientation='vertical'] > ol > li {
    flex-direction: column;
    align-items: stretch;
    flex: 0 0 auto;
  }
  .header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.25rem;
    border-color: transparent;
    background: transparent;
    text-align: start;
    min-block-size: var(--_target);
  }
  .header[aria-disabled='true'] {
    cursor: default;
    opacity: 0.55;
  }
  .header[data-locked] {
    cursor: default;
  }
  [data-labels='bottom'] .header,
  [data-labels='top'] .header {
    flex-direction: column;
    text-align: center;
  }
  [data-labels='top'] .header {
    flex-direction: column-reverse;
  }
  .marker {
    position: relative;
    display: inline-grid;
    place-items: center;
    flex: none;
    inline-size: var(--_dot);
    block-size: var(--_dot);
    border-radius: var(--war-stepper-marker-radius, 50%);
    border: 2px solid var(--_line);
    background: var(--_surface);
    font-weight: 600;
    transition:
      background var(--_ms) var(--_ease),
      border-color var(--_ms) var(--_ease);
  }
  [data-status='active'] > .header .marker {
    border-color: var(--_accent);
    background: var(--_accent);
    color: var(--war-color-on-primary, var(--_surface));
  }
  [data-status='completed'] > .header .marker {
    border-color: var(--_done);
  }
  [data-status='error'] > .header .marker {
    border-color: var(--_bad);
    border-radius: 0.25rem;
  }
  [data-status='warning'] > .header .marker {
    border-color: var(--_warn);
    border-style: double;
    border-width: 4px;
  }
  [data-status='skipped'] > .header .marker {
    border-style: dashed;
  }
  [data-status='active'] .label {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }
  .spinner {
    inline-size: 60%;
    block-size: 60%;
    border: 2px solid var(--_line);
    border-block-start-color: var(--_accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .ring {
    position: absolute;
    inset: -5px;
    border-radius: 50%;
    background: conic-gradient(
      var(--_fill) calc(var(--_p) * 1%),
      transparent 0
    );
    mask: radial-gradient(
      farthest-side,
      transparent calc(100% - 3px),
      var(--_text) 0
    );
  }
  .badge {
    position: absolute;
    inset-block-start: -0.5rem;
    inset-inline-end: -0.5rem;
    padding: 0 0.3rem;
    border-radius: 999px;
    border: 1px solid var(--_bad);
    background: var(--_surface);
    color: var(--_text);
    font-size: 0.7rem;
  }
  .texts {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    overflow-wrap: break-word;
    max-inline-size: var(--war-stepper-label-width, 14rem);
  }
  .sub {
    font-size: 0.8em;
    opacity: 0.8;
  }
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
  .errors {
    border: 2px solid var(--_bad);
    border-radius: var(--_radius);
    padding: 0.5rem;
  }
  .warnings {
    border: 2px dashed var(--_warn);
    border-radius: var(--_radius);
    padding: 0.5rem;
  }
  .errors ul,
  .warnings ul {
    margin: 0;
    padding-inline-start: 1.25rem;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: space-between;
    padding-block-start: 0.5rem;
  }
  .actions button {
    padding-inline: 1rem;
  }
  .primary {
    border-color: var(--_accent);
    font-weight: 700;
  }
  .gap {
    padding-inline: 0.5rem;
  }
  .summary {
    font-size: 0.875em;
  }
  :host([unstyled]) .header,
  :host([unstyled]) .actions button {
    all: revert;
  }
  :host([unstyled]) .marker,
  :host([unstyled]) .connector {
    display: none;
  }
  :host([unstyled]) ol {
    display: block;
    list-style: decimal;
    padding-inline-start: 1.5rem;
  }
  :host([unstyled]) li {
    display: list-item;
  }
  :host([unstyled]) .panel {
    border: 0;
    padding: 0;
  }
  .kit[data-forced='active'] .marker {
    border-color: ButtonText;
  }
  .kit[data-forced='active'] [data-status='active'] .marker {
    background: Highlight;
    color: HighlightText;
  }
  @media (forced-colors: active) {
    .marker {
      border-color: ButtonText;
    }
    [data-status='active'] > .header .marker {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
    .connector,
    .bar > span,
    .dots i[data-on] {
      forced-color-adjust: none;
      background: ButtonText;
    }
  }
  @media (prefers-contrast: more) {
    .marker {
      border-width: 3px;
    }
    .header[aria-disabled='true'] {
      opacity: 0.8;
    }
  }
`;
