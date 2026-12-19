import type { WarDrawer } from './war-drawer.js';

const scrollLocks = new Set<WarDrawer>();
let unlockPage: (() => void) | undefined;

/** Locks or releases document scroll when a modal drawer opens or closes. */
export function holdScroll(drawer: WarDrawer, hold: boolean): void {
  if (hold) scrollLocks.add(drawer);
  else scrollLocks.delete(drawer);
  if (scrollLocks.size && !unlockPage) {
    const page = document.documentElement;
    const { overflow, paddingRight } = page.style;
    const bar = window.innerWidth - page.clientWidth;
    page.style.overflow = 'hidden';
    if (bar > 0) page.style.paddingRight = `${bar}px`;
    unlockPage = () => Object.assign(page.style, { overflow, paddingRight });
  } else if (!scrollLocks.size && unlockPage) {
    unlockPage();
    unlockPage = undefined;
  }
}

