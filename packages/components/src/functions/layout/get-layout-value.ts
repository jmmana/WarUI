import type { WarButton } from '../../components/button/war-button.js';
import type { LayoutProp } from '../../components/button/button-layout-rules.js';
import { getButtonRuntime } from '../../components/button/button-host.js';

/** The prop's own value, or the provider default when the prop is unset. */
export function getLayoutValue(host: WarButton, prop: LayoutProp): unknown {
  if (prop === 'fullWidth' && host.block) return true;
  const own = (host as unknown as Record<string, unknown>)[prop];
  return own !== undefined ? own : getButtonRuntime(host).provider?.[prop];
}
