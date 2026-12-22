import { getIcon, type WarIconGlyph } from './icon-registry.js';

// One chunk per glyph: a bundler splits each import() below on its own.
const LOADERS: Readonly<Record<string, () => Promise<unknown>>> = {
  dashboard: () => import('./icons/dashboard.js'),
  quote: () => import('./icons/quote.js'),
  projects: () => import('./icons/projects.js'),
  agents: () => import('./icons/agents.js'),
  usage: () => import('./icons/usage.js'),
  users: () => import('./icons/users.js'),
  settings: () => import('./icons/settings.js'),
  providers: () => import('./icons/providers.js'),
  models: () => import('./icons/models.js'),
  'chevron-left': () => import('./icons/chevron-left.js'),
  'chevron-right': () => import('./icons/chevron-right.js'),
  'chevron-down': () => import('./icons/chevron-down.js'),
  bell: () => import('./icons/bell.js'),
  globe: () => import('./icons/globe.js'),
  token: () => import('./icons/token.js'),
  menu: () => import('./icons/menu.js'),
  close: () => import('./icons/close.js'),
  download: () => import('./icons/download.js'),
  filter: () => import('./icons/filter.js'),
  reset: () => import('./icons/reset.js'),
  alert: () => import('./icons/alert.js'),
  check: () => import('./icons/check.js'),
  clock: () => import('./icons/clock.js'),
  ban: () => import('./icons/ban.js'),
  x: () => import('./icons/x.js'),
  'arrow-left': () => import('./icons/arrow-left.js'),
  'arrow-right': () => import('./icons/arrow-right.js'),
  layers: () => import('./icons/layers.js'),
  table: () => import('./icons/table.js'),
  lock: () => import('./icons/lock.js'),
  sparkle: () => import('./icons/sparkle.js'),
  search: () => import('./icons/search.js'),
  offline: () => import('./icons/offline.js'),
  upload: () => import('./icons/upload.js'),
  file: () => import('./icons/file.js'),
  chat: () => import('./icons/chat.js'),
  eye: () => import('./icons/eye.js'),
  'eye-off': () => import('./icons/eye-off.js'),
  logout: () => import('./icons/logout.js'),
};

/** Loads the glyph of a built-in name; resolves to undefined for an unknown name. */
export async function loadIcon(
  name: string,
): Promise<WarIconGlyph | undefined> {
  if (Object.hasOwn(LOADERS, name)) await LOADERS[name]!();
  return getIcon(name);
}
