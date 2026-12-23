import { css } from 'lit';
import { toneStyles } from '../../base/variants.js';

/** Core styles for WarFab. */
export const FAB_CORE_STYLES = css`
      :host {
        --war-fab-fill: var(--war-color-primary);
        --war-fab-text: var(--war-color-on-primary);
        --war-fab-stroke: var(--war-color-primary);
        --war-fab-e0: var(--war-elevation-none, none);
        --war-fab-e1: var(
          --war-elevation-sm,
          0 1px 3px var(--war-color-border)
        );
        --war-fab-e2: var(
          --war-elevation-md,
          0 2px 8px var(--war-color-border)
        );
        --war-fab-e3: var(
          --war-elevation-lg,
          0 6px 16px var(--war-color-border)
        );
        --war-fab-gap: var(--war-space-xs);
        display: inline-block;
        position: relative;
      }
      :host([size='sm']) {
        --war-fab-size: 40px;
      }
      :host([size='lg']) {
        --war-fab-size: 96px;
      }
      :host([color='secondary']) {
        --war-fab-fill: var(--war-color-secondary);
        --war-fab-text: var(--war-color-on-secondary);
        --war-fab-stroke: var(--war-color-secondary);
      }
      :host([color='surface']) {
        --war-fab-fill: var(--war-color-surface);
        --war-fab-text: var(--war-color-primary);
        --war-fab-stroke: var(--war-color-border);
      }
      :host([color='tonal']) {
        --war-fab-fill: var(--war-color-primary-container);
        --war-fab-text: var(--war-color-on-primary-container);
        --war-fab-stroke: var(--war-color-primary-container);
      }
      ${toneStyles('fab')}
      [part='base'] {
        --war-fab-size-effective: var(--war-fab-size, 56px);
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-fab-gap);
        box-sizing: border-box;
        min-inline-size: var(--war-fab-size-effective);
        block-size: var(--war-fab-size-effective);
        max-inline-size: 100%;
        padding: 0;
        border: var(--war-border-width, 1px) solid
          var(--war-fab-border, var(--war-fab-stroke));
        border-radius: var(
          --war-fab-radius,
          var(--shape-radius, var(--war-radius-full, 50%))
        );
        background: var(--war-fab-background, var(--war-fab-fill));
        color: var(--war-fab-foreground, var(--war-fab-text));
        box-shadow: var(--war-fab-rest);
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: none;
        cursor: pointer;
        transition:
          box-shadow var(--war-duration-fast, 150ms) ease,
          transform var(--war-duration-fast, 150ms) ease;
      }
      /* Keeps a mini or custom small FAB at a 44px touch target. */
      [part='base']::after {
        content: '';
        position: absolute;
        inset: min(0px, calc((var(--war-fab-size-effective) - 44px) / 2));
      }
      [part='base'][data-extended] {
        padding-inline: var(--war-space-md, 16px);
      }
      :host([shape='rounded']) {
        --shape-radius: var(--war-radius-lg, 16px);
      }
      :host([shape='square']) {
        --shape-radius: var(--war-radius-sm, 4px);
      }
      :host([shape='pill']) {
        --shape-radius: 9999px;
      }
      :host([shape='circle']) [part='base'][data-extended] {
        --shape-radius: 9999px;
      }
      [part='base']:hover:not([aria-disabled='true']) {
        box-shadow: var(--war-fab-hover);
      }
      [part='base']:active:not([aria-disabled='true']) {
        box-shadow: var(--war-fab-press);
        transform: scale(0.97);
      }
      [part='base'][aria-disabled='true'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        border-color: transparent;
        box-shadow: none;
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
      }
      [part='icon'],
      [part='active-icon'],
      [part='content'] {
        display: inline-grid;
        place-items: center;
        line-height: 1;
        font-size: calc(var(--war-fab-size-effective) * 0.43);
      }
      [part='icon'],
      [part='active-icon'] {
        grid-area: 1 / 1;
        transition:
          opacity var(--war-duration-fast, 150ms) ease,
          rotate var(--war-duration-fast, 150ms) ease;
      }
      .stack {
        display: inline-grid;
        place-items: center;
      }
      [part='active-icon'] {
        opacity: 0;
        rotate: 90deg;
      }
      [data-morph][data-active] [part='icon'] {
        opacity: 0;
        rotate: -90deg;
      }
      [data-morph][data-active] [part='active-icon'] {
        opacity: 1;
        rotate: 0deg;
      }
      [data-active]:not([data-morph]) [part='icon'] {
        rotate: 45deg;
      }
      [part='content'] {
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        border-radius: inherit;
      }
      [part='content'] ::slotted(*) {
        max-inline-size: 100%;
        max-block-size: 100%;
        object-fit: cover;
      }
      [data-content] .stack {
        display: none;
      }
      /* Empty wrappers must not push the icon off centre. */
      [part='base']:not([data-content]) [part='content'] {
        display: none;
      }
      [part='label'][data-collapsed] {
        margin-inline-start: calc(-1 * var(--war-fab-gap));
      }
      [part='label'] {
        max-inline-size: var(--war-fab-label-max-inline-size, 16rem);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        transition:
          max-inline-size var(--war-duration-fast, 150ms) ease,
          opacity var(--war-duration-fast, 150ms) ease;
      }
      [part='label'][data-collapsed] {
        max-inline-size: 0;
        opacity: 0;
      }
      [data-loading] .stack,
      [data-loading] [part='content'],
      [data-loading] [part='label'] {
        visibility: hidden;
      }
      [part='spinner'] {
        position: absolute;
        inset: 0;
        margin: auto;
        inline-size: 40%;
        block-size: 40%;
        max-inline-size: 28px;
        max-block-size: 28px;
        border: 2px solid currentColor;
        border-inline-end-style: dotted;
        border-radius: 50%;
        animation: war-fab-spin var(--war-duration-slow, 600ms) linear infinite;
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: -4px;
        inset-inline-end: -4px;
        min-inline-size: 18px;
        block-size: 18px;
        padding-inline: 5px;
        border-radius: 9px;
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-size: 11px;
        font-weight: var(--war-font-weight-semibold);
        line-height: 18px;
        text-align: center;
        pointer-events: none;
      }
      [part='badge'][data-dot] {
        min-inline-size: 10px;
        inline-size: 10px;
        block-size: 10px;
        padding: 0;
        border-radius: 50%;
      }
      [part='progress'] {
        position: absolute;
        inset: -6px;
        inline-size: calc(100% + 12px);
        block-size: calc(100% + 12px);
        overflow: visible;
        pointer-events: none;
        fill: none;
        stroke-width: 2.5;
      }
      [part='progress'] .track {
        stroke: var(--war-color-border);
      }
      [part='progress'] .arc {
        stroke: var(--war-fab-fill);
        stroke-linecap: round;
        transform: rotate(-90deg);
        transform-origin: center;
        transition: stroke-dasharray var(--war-duration-fast, 150ms) ease;
      }
      [part='progress'][data-indeterminate] {
        animation: war-fab-spin 1.2s linear infinite;
      }
`;
