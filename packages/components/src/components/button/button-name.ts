/** The accessible name parts several content features read. */
import { enumOr } from '../../base/variants.js';
import { getSlottedLabelText, isButtonBusy } from './button-host.js';
import { LOADING_LABELS } from './button-options.js';
import type { WarButton } from './war-button.js';

export { getLabelledByText } from '../../functions/a11y/get-labelled-by-text.js';
export { getLoadingMode } from '../../functions/a11y/get-loading-mode.js';
export { getRawLabelText } from '../../functions/a11y/get-raw-label-text.js';
export { getExplicitName } from '../../functions/a11y/get-explicit-name.js';
