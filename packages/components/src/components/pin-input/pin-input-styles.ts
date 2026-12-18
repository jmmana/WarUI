import { css } from 'lit';
import { pinInputStylesCells } from './pin-input-styles-cells.js';
import { pinInputStylesMessage } from './pin-input-styles-message.js';
import { pinInputStylesThemes } from './pin-input-styles-themes.js';
import { pinInputStylesModes } from './pin-input-styles-modes.js';

export const pinInputStyles = css`${pinInputStylesCells}${pinInputStylesMessage}${pinInputStylesThemes}${pinInputStylesModes}`;
