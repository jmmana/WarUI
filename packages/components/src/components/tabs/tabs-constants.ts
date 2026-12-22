import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { createWidthWatcher } from '../../base/size-watch.js';

export const fields = 'input, select, textarea';

export const catalog = new Messages();

/** Marker CSS for pages where scripts are off: every panel stays readable. */
export const tabsProgressiveCss =
  'war-tabs:not(:defined) > [data-label]::before { content: attr(data-label); display: block; font-weight: bold; }';

/** All instances share one ResizeObserver. */
export const watchSize = createWidthWatcher();
