import { css } from 'lit';

/** Core styles for WarBreadcrumb. */
export const BREADCRUMB_CORE_STYLES = css`
    :host {
      display: block;
    }

    ol {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0.25em 0.5em;
      list-style: none;
      margin: 0;
      padding: 0;
    }

    li {
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }

    a {
      color: var(--war-color-link, LinkText);
    }

    [aria-current='page'] {
      font-weight: 600;
    }

    :host([size='sm']) nav {
      font-size: 0.875em;
    }
    :host([size='lg']) nav {
      font-size: 1.25em;
    }
    :host([density='compact']) ol {
      gap: 0.1em 0.25em;
    }
    :host([density='spacious']) ol {
      gap: 0.5em 1em;
    }
    :host([wrap='false']) ol {
      flex-wrap: nowrap;
      overflow-x: auto;
    }
    :host([surface='bar']) nav,
    :host([surface='card']) nav {
      padding: 0.5em 0.75em;
      background: var(--war-color-surface-subtle, Canvas);
    }
    :host([surface='card']) nav {
      border-radius: 0.5em;
      box-shadow: 0 1px 3px color-mix(in srgb, currentColor 25%, transparent);
    }
    :host([bordered]) nav {
      border: 1px solid
        var(
          --war-color-border-subtle,
          color-mix(in srgb, currentColor 30%, transparent)
        );
    }
    :host([sticky]) {
      position: sticky;
      inset-block-start: var(--war-breadcrumb-sticky-offset, 0);
      z-index: 1;
    }
    :host([sticky]) nav {
      background: var(--war-color-surface-subtle, Canvas);
      box-shadow: 0 1px 3px color-mix(in srgb, currentColor 25%, transparent);
    }
    :host([variant='pill']) li > :not([part='separator']):not(war-tooltip),
    :host([variant='pill']) li war-tooltip > * {
      padding: 0.1em 0.7em;
      border-radius: 1em;
      background: color-mix(in srgb, currentColor 10%, transparent);
    }
    :host([variant='outline']) li > :not([part='separator']):not(war-tooltip),
    :host([variant='outline']) li war-tooltip > * {
      padding: 0.1em 0.6em;
      border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
      border-radius: 0.3em;
    }
    :host([variant='arrow']) li > :not([part='separator']):not(war-tooltip),
    :host([variant='arrow']) li war-tooltip > * {
      padding: 0.1em 0.8em;
      background: color-mix(in srgb, currentColor 10%, transparent);
      clip-path: polygon(
        0 0,
        calc(100% - 0.5em) 0,
        100% 50%,
        calc(100% - 0.5em) 100%,
        0 100%
      );
    }
    :host([current-style='underline']) [aria-current='page'] {
      font-weight: inherit;
      text-decoration: underline;
    }
    :host([current-style='highlight']) [aria-current='page'] {
      background: color-mix(in srgb, currentColor 18%, transparent);
      padding-inline: 0.4em;
      border-radius: 0.25em;
    }
    :host([current-style='none']) [aria-current='page'] {
      font-weight: inherit;
    }
    :host([overflow-mode='scroll']) ol {
      flex-wrap: nowrap;
      overflow-x: auto;
    }
    :host([overflow-mode='scroll']) li {
      white-space: nowrap;
      flex: none;
    }
    li {
      position: relative;
    }
    [part='ellipsis'] {
      font: inherit;
      color: inherit;
      background: none;
      border: 1px solid transparent;
      border-radius: 0.25em;
      cursor: pointer;
      padding-inline: 0.4em;
    }
    [part='ellipsis']:focus-visible {
      outline: 2px solid currentColor;
    }
    [part='menu'] {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-start: 0;
      z-index: 2;
      min-inline-size: 10em;
      margin: 0;
      padding: 0.25em;
      list-style: none;
      background: var(--war-color-surface-subtle, Canvas);
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
      border-radius: 0.4em;
    }
    [part='menu'][data-placement='bottom-end'] {
      inset-inline-start: auto;
      inset-inline-end: 0;
    }
    :host([transition='fade']) li {
      animation: war-breadcrumb-fade var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    :host([transition='slide']) li {
      animation: war-breadcrumb-in var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    :host([transition='scale']) li {
      animation: war-breadcrumb-scale var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    @keyframes war-breadcrumb-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes war-breadcrumb-scale {
      from {
        opacity: 0;
        transform: scale(0.7);
      }
    }
    :host([theme='light']) {
      color-scheme: light;
    }
    :host([theme='dark']) {
      color-scheme: dark;
    }
    :host([theme='high-contrast']) a[part='link'] {
      text-decoration: underline;
      text-decoration-thickness: 0.125em;
    }
    :host([theme='high-contrast']) a[part='link']:focus-visible {
      outline: 0.1875em solid currentColor;
      outline-offset: 0.125em;
    }
    :host([theme='high-contrast']) [aria-current] {
      font-weight: 700;
      text-decoration: underline double;
    }
    :host([underline='always']) a[part='link'] {
      text-decoration: underline;
    }
    :host([underline='none']) a[part='link'] {
      text-decoration: none;
    }
    :host([underline='hover']) a[part='link']:not(:hover) {
      text-decoration: none;
    }
    a[part='link'] {
      color: var(--war-breadcrumb-link-color, var(--war-color-link));
    }
    a[part='link']:hover {
      color: var(--war-breadcrumb-link-hover-color, var(--war-color-link));
    }
    a[part='link']:active {
      color: var(--war-breadcrumb-link-active-color, var(--war-color-link));
    }
    a[part='link']:visited {
      color: var(--war-breadcrumb-link-visited-color, var(--war-color-link));
    }
    [part='separator'] {
      color: var(--war-breadcrumb-separator-color, var(--war-color-text-muted));
      font-size: var(--war-breadcrumb-separator-size, 1em);
    }
    [part='navigation'] {
      font-family: var(--war-breadcrumb-font-family, inherit);
      font-size: var(--war-breadcrumb-font-size, inherit);
      font-weight: var(--war-breadcrumb-font-weight, inherit);
      line-height: var(--war-breadcrumb-line-height, inherit);
    }
    :host([inherit-font]) [part='navigation'] {
      font: inherit;
    }
    :host([label-wrap='wrap']) [part='label'],
    :host([label-wrap='wrap']) a[part='link'] {
      white-space: normal;
      overflow-wrap: anywhere;
    }
    [part='error'] {
      color: var(--war-color-danger);
    }
    @media (prefers-reduced-motion: reduce) {
      :host([transition]) li {
        animation: none;
      }
    }
    :host([animate]) li {
      animation: war-breadcrumb-in var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    @keyframes war-breadcrumb-in {
      from {
        opacity: 0;
        transform: translateX(-0.5em);
      }
    }
`;
