import { css } from 'lit';

/** Styles of the pivot grid: field list, tree, drop zone and chip. */
export const pivotGridWorkspaceStyles = css`
    .toggle {
      all: unset;
      cursor: pointer;
      min-inline-size: 24px;
      min-block-size: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--_accent);
    }
    .toggle:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .toolbar {
      padding-block-end: 0.25rem;
    }
    .workspace {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
    }
    .main {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    .field-list {
      flex: 0 0 auto;
      inline-size: var(--war-pivot-panel-width, 18rem);
      max-inline-size: 100%;
      border: 1px solid var(--_border);
      background: var(--_surface);
      padding: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      position: relative;
    }
    .workspace[data-position='start'] .field-list {
      order: -1;
    }
    .field-list[data-mode='dialog'] {
      position: absolute;
      z-index: 5;
      inset-block-start: 2rem;
      inset-inline-end: 0;
    }
    .workspace:has(.field-list[data-mode='dialog']) {
      position: relative;
    }
    .field-list[data-layout='sideBySide'] {
      flex-direction: row;
      inline-size: auto;
    }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .panel-head h3 {
      margin: 0;
      font-size: 1rem;
    }
    .tree {
      overflow: auto;
      max-block-size: var(--war-pivot-tree-height, 17.5rem);
      border: 1px solid var(--_border);
    }
    .tree-item {
      min-block-size: 28px;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      cursor: default;
    }
    .tree-item:focus-visible,
    .chip:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .tree-item[data-depth='1'] {
      padding-inline-start: 1rem;
    }
    .tree-item[data-depth='2'] {
      padding-inline-start: 2rem;
    }
    .tree-item[data-depth='3'] {
      padding-inline-start: 3rem;
    }
    .tree-item[data-depth='4'] {
      padding-inline-start: 4rem;
    }
    .zones {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .field-list[data-zone-grid='1x4'] .zones {
      grid-template-columns: 1fr;
    }
    .zone,
    .bar-zone {
      border: 1px dashed var(--_border);
      min-block-size: 2.5rem;
      padding: 0.25rem;
    }
    .zone-title {
      margin: 0 0 0.25rem;
      font-size: 0.8rem;
      color: var(--_muted);
    }
    .chips {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.125rem 0.5rem;
      border: 1px solid var(--_border);
      border-radius: 1rem;
      background: var(--_surface);
      cursor: grab;
    }
    .chip[data-grabbed] {
      outline: 2px dashed var(--_accent);
    }
    .chip-button {
      all: unset;
      cursor: pointer;
      min-inline-size: 24px;
      min-block-size: 24px;
      text-align: center;
    }
    .chip-button:focus-visible {
      outline: 2px solid var(--_accent);
    }
    .grouping-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding-block-end: 0.5rem;
      max-inline-size: 100%;
    }
    .splitter {
      inline-size: 6px;
      align-self: stretch;
      cursor: col-resize;
      background: var(--_border);
    }
    .message {
      color: var(--_accent);
      margin: 0;
    }
    .menu,
    .popup,
    .dialog,
    .confirm {
      border: 1px solid var(--_border);
      background: var(--_surface);
      padding: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      max-inline-size: 22rem;
    }
    .members {
      overflow: auto;
      max-block-size: 14rem;
    }
    .member {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      min-block-size: 28px;
    }
    th .label[dir='auto'] {
      unicode-bidi: isolate;
    }
    :host(:dir(rtl)) [data-mirrorable] {
      transform: scaleX(-1);
    }
    :host(:dir(rtl)) .toggle {
      text-align: end;
    }
`;
