import { css } from 'lit';

/** Styles of the word cloud: variants, words, hover and linked states. */
export const wordCloudStyles = css`
      :host([variant='bordered']) {
        border: 1px solid var(--war-color-border);
        border-radius: 8px;
        padding: 0.5rem;
      }
      :host([variant='elevated']) {
        box-shadow: 0 2px 10px
          color-mix(in srgb, var(--war-color-on-surface) 22%, transparent);
        border-radius: 8px;
        padding: 0.5rem;
      }
      :host([hover-effect='scale']) .mark:hover .word,
      :host([hover-effect='scale']) .mark:focus-visible .word {
        font-size: 1.12em;
      }
      :host([hover-effect='highlight']) .mark:hover .word {
        text-decoration: underline;
      }
      @media print {
        :host {
          display: block;
          break-inside: avoid;
          color: CanvasText;
          background: Canvas;
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        :host([variant='elevated']) {
          box-shadow: none;
        }
        slot[name='toolbar'],
        .player,
        .controls {
          display: none;
        }
        .mark {
          transition: none;
        }
      }
      :host([animated]) .mark {
        transition: transform 0.4s ease;
      }
      .mark .shape.word {
        stroke: none;
      }
      .mark.selected .shape.word {
        text-decoration: underline;
        stroke: var(--war-color-on-surface);
        stroke-width: 0.6px;
      }
      .mark:focus-visible .shape.word {
        text-decoration: underline;
        stroke: var(--war-focus-ring-color, var(--war-color-focus-ring));
        stroke-width: 1px;
      }
      .word {
        cursor: default;
        font-family: var(--war-wc-font-family, inherit);
        letter-spacing: var(--war-wc-letter-spacing, normal);
      }
      :host([linked]) .word {
        cursor: pointer;
      }
    `;
