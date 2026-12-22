/** Styles of the variants, shapes, label positions, state labels and segments. */
import { css } from 'lit';

export const styles = css`
      :host([shape='square']) [part='track'],
      :host([shape='square']) [part='thumb'] {
        border-radius: 0;
      }
      :host([shape='rounded']) [part='track'] {
        border-radius: 6px;
      }
      :host([shape='rounded']) [part='thumb'] {
        border-radius: 4px;
      }
      :host([animation='none']) {
        --war-switch-duration: 0;
      }
      :host([animation='fade']) [part='thumb'] {
        transition: opacity calc(var(--war-switch-duration, 120) * 1ms);
      }
      :host([label-position='start']) [part='base'] {
        flex-direction: row-reverse;
      }
      :host([label-position='top']) [part='base'] {
        flex-direction: column-reverse;
        align-items: flex-start;
      }
      :host([label-position='bottom']) [part='base'] {
        flex-direction: column;
        align-items: flex-start;
      }
      [part='track-label'] {
        position: absolute;
        inset-block: 0;
        display: flex;
        align-items: center;
        padding-inline: 0.35em;
        font-size: calc(var(--war-switch-height) * 0.45);
        pointer-events: none;
      }
      [part='track-label'].on {
        inset-inline-start: 0;
      }
      [part='track-label'].off {
        inset-inline-end: 0;
      }
      [part='track'].labelled {
        inline-size: calc(var(--war-switch-height) * 2.8);
      }
      :host([variant='cell']) {
        display: inline-flex;
        justify-content: center;
        inline-size: 100%;
      }
      :host([variant='cell']) [part='label'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      :host([variant='row']) {
        display: block;
      }
      :host([variant='row']) [part='base'] {
        inline-size: 100%;
        justify-content: space-between;
        flex-direction: row-reverse;
        padding: var(--war-space-sm);
        border-bottom: var(--war-border-width) solid var(--war-color-border);
      }
      [part='segments'] {
        display: inline-flex;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: 6px;
        overflow: hidden;
      }
      [part='segment'] {
        padding: 0.25em 0.75em;
      }
      [part='segment'][data-active] {
        background: var(--war-switch-track-on, var(--war-switch-fill));
        color: var(--war-switch-text);
      }
`;
