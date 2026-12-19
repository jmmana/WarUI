import { css } from 'lit';
import { ratingStylesBase } from './rating-styles-base.js';
import { ratingStylesState } from './rating-styles-state.js';
import { ratingStylesGlyph } from './rating-styles-glyph.js';
import { ratingStylesLabel } from './rating-styles-label.js';

export const ratingStyles = css`${ratingStylesBase}${ratingStylesState}${ratingStylesGlyph}${ratingStylesLabel}`;
