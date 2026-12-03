import type { WarCollapse, WarCollapseToggleDetail } from './war-collapse.js';

export const collapseGroupRequests = new WeakMap<
  WarCollapse,
  (detail: WarCollapseToggleDetail) => boolean
>();
