import type { WarButton } from '../../components/button/war-button.js';
import { isButtonBusy } from './is-button-busy.js';
import { getButtonBase } from './get-button-base.js';

/** True when the visible label is hidden (`label-while-loading="hide"` or a circle). */
export function isLabelHidden(host: WarButton): boolean {
  return (
    (isButtonBusy(host) && host.labelWhileLoading === 'hide') ||
    getButtonBase(host)?.dataset['shape'] === 'circle'
  );
}
