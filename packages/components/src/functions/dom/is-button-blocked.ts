import type { WarButton } from '../../components/button/war-button.js';
import { getButtonState } from './get-button-state.js';
import { isHardDisabled } from './is-hard-disabled.js';
import { isSoftDisabled } from './is-soft-disabled.js';
import { getButtonRuntime } from './get-button-runtime.js';

/** True when activation is blocked by a disabled, loading or cooling state. */
export function isButtonBlocked(host: WarButton): boolean {
  const { isPending } = getButtonState(host);
  return (
    isHardDisabled(host) ||
    isSoftDisabled(host) ||
    host.loading ||
    Boolean(getButtonRuntime(host).cooling) ||
    (isPending && host.pendingPolicy === 'ignore') ||
    host.forcedState === 'disabled'
  );
}
