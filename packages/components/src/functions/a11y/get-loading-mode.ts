import type { WarButton } from '../../components/button/war-button.js';
import { isButtonBusy } from '../../components/button/button-host.js';
import { enumOr } from '../../base/variants.js';
import { LOADING_LABELS } from '../../components/button/button-options.js';

/** What the label does while busy: `keep`, `hide` or `replace`. */
export function getLoadingMode(host: WarButton): 'keep' | 'hide' | 'replace' {
  return isButtonBusy(host)
    ? enumOr(host.labelWhileLoading, LOADING_LABELS, 'keep')
    : 'keep';
}
