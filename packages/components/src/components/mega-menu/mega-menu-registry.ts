import type { WarMegaMenu } from './war-mega-menu.js';

/** Every connected mega menu, so one can close when another opens. */
export const MEGA_MENU_REGISTRY = new Set<WarMegaMenu>();
