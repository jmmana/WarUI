import type { WarButton } from '../../components/button/war-button.js';
import { BASE_STYLES } from '../../components/button/button-host.js';
import { getButtonBase } from './get-button-base.js';

/**
 * Sets the inline custom properties one feature owns on the base element and
 * keeps the other features' ones; a later declared feature wins a shared name.
 */
export function setBaseStyles(
  host: WarButton,
  owner: string,
  styles: Record<string, string | undefined>,
): void {
  let owners = BASE_STYLES.get(host);
  if (!owners) BASE_STYLES.set(
      host,
      (owners = new Map<string, Record<string, string | undefined>>()),
    );
  owners.set(owner, styles);
  const order = Object.keys((host.constructor as typeof WarButton).features);
  const merged: Record<string, string> = {};
  for (const name of [...owners.keys()].sort(
    (a, b) => order.indexOf(a) - order.indexOf(b),
  ))
    for (const [property, value] of Object.entries(owners.get(name) ?? {}))
      if (value) merged[property] = value;
  const text = Object.entries(merged)
    .map(([property, value]) => `${property}:${value};`)
    .join('');
  const base = getButtonBase(host);
  if (!base) return;
  if (!text) base.removeAttribute('style');
  else if (base.getAttribute('style') !== text) base.setAttribute('style', text);
}
