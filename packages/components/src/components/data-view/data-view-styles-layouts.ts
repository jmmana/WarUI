import { css } from 'lit';

/** Data view layout, media, sticky, hover action and density styles. */
export const DATA_VIEW_LAYOUT_STYLES = css`
  :host {
    display: block;
  }
  .items {
    display: block;
  }
  :host([layout='grid']) .items {
    display: grid;
    gap: var(--war-data-view-row-gap, 1rem)
      var(--war-data-view-column-gap, 1rem);
    grid-template-columns: repeat(var(--war-data-view-columns, 3), 1fr);
  }
  :host([layout='grid']) .items > [part='group'] {
    grid-column: 1 / -1;
    margin-block-end: var(--war-data-view-section-spacing, 0);
  }
  :host([layout='grid']) [part='group'] > [role='group'] {
    display: grid;
    gap: var(--war-data-view-section-gap, var(--war-data-view-row-gap, 1rem));
    grid-template-columns: var(
      --war-data-view-section-columns,
      repeat(var(--war-data-view-columns, 3), 1fr)
    );
  }
  :host([layout='strip']) .items {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    column-gap: var(--war-data-view-column-gap, 0.75rem);
    scroll-behavior: var(--war-data-view-scroll-behavior, smooth);
    scroll-snap-type: var(--war-data-view-snap, none);
  }
  :host([layout='strip']) .items > [role='row'] {
    flex: 0 0 var(--war-data-view-strip-width, 180px);
    scroll-snap-align: var(--war-data-view-snap-align, none);
  }
  @media (prefers-reduced-motion: reduce) {
    :host([layout='strip']) .items {
      scroll-behavior: auto;
    }
  }
  :host([data-custom-layout]) .items {
    position: relative;
  }
  :host([data-custom-layout]) .items > [role='row'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
  }
  :host([layout='masonry']) .items {
    position: relative;
  }
  :host([layout='masonry']) .items > [role='row'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    box-sizing: border-box;
  }
  :host([equal-height-rows]) .items {
    grid-auto-rows: 1fr;
  }
  [role='row'][tabindex] {
    cursor: pointer;
  }
  :host([layout='table']) [role='row'] {
    display: grid;
    grid-template-columns: var(--war-data-view-row-template, 1fr);
  }
  [data-align='end'] {
    text-align: end;
  }
  .media {
    position: relative;
    overflow: hidden;
    width: 100%;
    background: var(
      --war-data-view-media-placeholder,
      var(--war-color-surface-muted)
    );
    aspect-ratio: var(--war-data-view-media-ratio, auto);
  }
  .media img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: var(--war-data-view-media-fit, cover);
    object-position: var(--war-data-view-media-position, 50% 50%);
  }
  .media[data-state='loaded'] [part='placeholder'],
  .media:not([data-state='error']) [part='fallback'] {
    display: none;
  }
  .media [part='placeholder'],
  .media [part='fallback'] {
    position: absolute;
    inset: 0;
  }
  .media img {
    transition: opacity 200ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    .media img {
      transition: none;
    }
  }
  .media[data-state='error'] img {
    visibility: hidden;
  }
  :host([sticky-header]) [part='header'],
  :host([sticky-header]) [role='row']:has(> [role='columnheader']) {
    position: sticky;
    top: var(--war-data-view-sticky-offset, 0px);
    z-index: 2;
    background: var(
      --war-data-view-sticky-background,
      var(--war-color-surface)
    );
  }
  :host([sticky-footer]) [part='footer'] {
    position: sticky;
    bottom: 0;
    z-index: 2;
    background: var(
      --war-data-view-sticky-background,
      var(--war-color-surface)
    );
  }
  :host([data-stuck]) [part='header'] {
    box-shadow: var(--war-data-view-stuck-shadow, var(--war-shadow-sm));
  }
  :host([scroll-container='internal']) {
    overflow: auto;
    max-block-size: var(--war-data-view-max-height, none);
    scroll-padding-block: var(--war-data-view-sticky-padding, 0px);
  }
  :host([data-coarse]) [role='row'],
  :host([data-coarse]) button {
    min-block-size: 44px;
    min-inline-size: 44px;
  }
  [data-hover-action] {
    visibility: hidden;
  }
  :host([hover-actions='always']) [data-hover-action],
  :host([data-coarse]) [data-hover-action],
  [role='row']:hover [data-hover-action],
  [role='row']:focus-within [data-hover-action] {
    visibility: visible;
  }
  :host([hover-actions='never']) [data-hover-action] {
    display: none;
  }
  .stack > div {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .stack dt {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .stack dd {
    margin: 0;
  }
  :host([table-reflow='scroll'][layout='table']) .items {
    overflow-x: auto;
  }
  :host([table-reflow='scroll'][layout='table']) [role='row'] {
    min-width: max-content;
  }
  [data-align='center'] {
    text-align: center;
  }
  [role='gridcell'] {
    padding: var(--war-data-view-item-padding, 0.5rem 0.75rem);
    font-size: max(0.75rem, var(--war-data-view-font-size, 0.9375rem));
  }
  :host([layout='compact']) [role='gridcell'] {
    padding: var(--war-data-view-compact-padding, 0.25rem 0.5rem);
  }
  :host([layout='dense']) [role='gridcell'] {
    padding: var(--war-data-view-dense-padding, 0.125rem 0.375rem);
    font-size: 0.875em;
  }
`;
