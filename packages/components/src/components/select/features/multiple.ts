/** Multiple selection: the tag chips and the styles of the multi layout. */
import { renderChips, type ChipSettings } from '../select-chips.js';
import { selectMultiStyles } from '../select-multi-styles.js';

export { renderSelectAll, renderActionBar, renderCommitBar } from '../select-actions-view.js';

export const styles = selectMultiStyles;

export const render = (_host: unknown, settings: ChipSettings) =>
  renderChips(settings);
