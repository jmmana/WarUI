import { css } from 'lit';

/** Estilos de layout de contenido, posiciones de media, tipografía y colapsable. */
export const ALERT_CONTENT_STYLES = css`

  [part='content'] {
    display: flex;
    gap: var(--war-space-sm, 0.5rem);
  }
  [part='content'][data-media-position='top'] {
    flex-direction: column;
  }
  [part='content'][data-media-position='bottom'] {
    flex-direction: column-reverse;
  }
  [part='content'][data-media-position='end'] {
    flex-direction: row-reverse;
  }
  [part='media'] {
    max-inline-size: 6rem;
    max-block-size: 6rem;
    object-fit: cover;
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  [part='text'] {
    display: block;
    min-inline-size: 0;
    flex: 1;
  }
  [part='title'],
  [part='description'] {
    display: block;
  }
  [part='content'][data-single-line] [part='text'] {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  [part='content'][data-single-line] [part='title'],
  [part='content'][data-single-line] [part='description'] {
    display: inline;
  }
  [part='body'][data-clamped] {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--alert-lines, 2);
    line-clamp: var(--alert-lines, 2);
    overflow: hidden;
  }
  [part='expand'],
  [part='details'] {
    display: block;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  [part='meta'] {
    display: block;
    font-size: 0.875em;
    opacity: 0.8;
  }
  [part='messages'] {
    margin: 0;
    padding-inline-start: 1.25em;
  }
  [part='content'][data-code] [part='description'],
  ::slotted(code),
  ::slotted(kbd) {
    font-family: var(--war-font-mono, ui-monospace, monospace);
    font-size: 0.9em;
  }
  ::slotted(kbd) {
    padding: 0 0.35em;
    border: 1px solid currentColor;
    border-radius: 0.25em;
  }
  [part='skeleton'] {
    display: block;
    min-block-size: 2.5em;
  }
  [part='skeleton'] i {
    display: block;
    block-size: 0.75em;
    margin-block: 0.4em;
    border-radius: 0.25em;
    background: color-mix(in srgb, currentColor 20%, transparent);
    animation: war-alert-pulse 1.2s ease-in-out infinite;
  }
  [part='skeleton'] i:last-child {
    inline-size: 60%;
  }
  @keyframes war-alert-pulse {
    50% {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='skeleton'] i {
      animation: none;
    }
  }
  [part='secondary'][data-collapsed] {
    display: none;
  }
  @media (min-width: 40rem) {
    [part='secondary'][data-priority='auto'] {
      display: block;
    }
    [part='details'][aria-expanded] {
      /* the toggle stays available on every width for the primary priority */
    }
  }

  [part='base'] {
    position: relative;
  }
  [part='base'][data-state='exiting'] {
    opacity: 0;
    transition: opacity var(--alert-transition, 150ms);
  }
  [part='progress'] {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 4px;
    background: var(--alert-tone);
    transform-origin: left center;
    animation: war-alert-progress var(--alert-duration, 5s) linear forwards;
  }
  [part='progress'][data-type='thin'] {
    block-size: 2px;
  }
  [part='progress'][data-paused] {
    animation-play-state: paused;
  }
  :host(:dir(rtl)) [part='progress'] {
    transform-origin: right center;
  }
  @keyframes war-alert-progress {
    from {
      transform: scaleX(1);
    }
    to {
      transform: scaleX(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='base'][data-state='exiting'] {
      transition: none;
    }
  }
`;
