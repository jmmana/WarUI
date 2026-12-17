import { css } from 'lit';
import { TEXT_BOX_FIELD_STYLES } from './text-box-styles-field.js';
import { TEXT_BOX_STATES_STYLES } from './text-box-styles-states.js';

/** Every `--war-textbox-*` token falls back to the library token. */
export const textBoxStyles = css`${TEXT_BOX_FIELD_STYLES}${TEXT_BOX_STATES_STYLES}`;
