import type { CSSResultGroup } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { chipLayoutStyles } from './chip-styles-layout.js';
import { chipControlStyles } from './chip-styles-controls.js';
import { chipModeStyles } from './chip-styles-modes.js';

/** Styles of the component, composed from the purpose files. */
export const chipStyles: CSSResultGroup = [
  WarElement.styles,
  chipLayoutStyles,
  chipControlStyles,
  chipModeStyles,
];
