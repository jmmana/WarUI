/** Menu-bar behaviour shared by dropdowns that carry the same `menu-bar` group name. */
export interface BarMember extends HTMLElement {
  menuBar: string;
  hoverSwitch: boolean;
  disabled: boolean;
  open: boolean;
  show(reason?: 'keyboard' | 'api' | 'pointer'): Promise<boolean>;
  hide(reason?: 'keyboard' | 'api' | 'pointer'): Promise<boolean>;
  triggerElement(): HTMLElement | null;
}

export function barMembers(host: BarMember): BarMember[] {
  const root = host.getRootNode() as Document | ShadowRoot;
  return [...root.querySelectorAll<BarMember>('war-dropdown')].filter(
    (el) => el.menuBar === host.menuBar && !el.disabled,
  );
}

/** Hover over a neighbour while a bar menu is open: the neighbour opens, the other closes. */
export async function switchOnHover(host: BarMember): Promise<void> {
  if (!host.menuBar || !host.hoverSwitch || host.open || host.disabled) return;
  const others = barMembers(host).filter((el) => el !== host);
  const openOne = others.find((el) => el.open);
  if (!openOne) return;
  await openOne.hide('pointer');
  await host.show('pointer');
}

/** Left and right arrows move across the bar; an open menu moves its panel along. */
export async function moveAcross(
  host: BarMember,
  key: string,
  rtl: boolean,
): Promise<boolean> {
  if (!host.menuBar || (key !== 'ArrowLeft' && key !== 'ArrowRight'))
    return false;
  const all = barMembers(host);
  const index = all.indexOf(host);
  if (index < 0 || all.length < 2) return false;
  const step = (key === 'ArrowRight') !== rtl ? 1 : -1;
  const next = all[(index + step + all.length) % all.length]!;
  const wasOpen = host.open;
  if (wasOpen) await host.hide('keyboard');
  next.triggerElement()?.focus();
  if (wasOpen) await next.show('keyboard');
  return true;
}
