import { WarElement } from '../../base/war-element.js';
import { searchBoxFieldStyles } from './search-box-styles-field.js';
import { searchBoxLayoutStyles } from './search-box-styles-layout.js';

/** Combined styles for WarSearchBox. */
export const searchBoxStyles = [
  WarElement.styles,
  searchBoxFieldStyles,
  searchBoxLayoutStyles,
];
