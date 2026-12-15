import type { WarDashboardLayout } from '../war-dashboard-layout.js';

type Theme = 'auto' | 'light' | 'dark' | 'high-contrast';

interface Self {
  theme: Theme;
  send(name: string, detail: unknown): boolean;
}

/** Switches theme and tells listeners. */
export function setTheme(host: WarDashboardLayout, name: Theme): void {
  const self = host as unknown as Self;
  const previous = self.theme;
  self.theme = name;
  self.send('theme-change', { theme: name, previous, source: 'api' });
}

/** The `--war-dash-*` tokens as computed on the host. */
export function getTokens(host: WarDashboardLayout): Record<string, string> {
  const self = host;
  const style = self.ownerDocument.defaultView?.getComputedStyle(self);
  const names = [
    'gap-column',
    'gap-row',
    'tile-bg',
    'tile-border',
    'radius-tile',
    'header-height',
    'handle-size',
    'placeholder-bg',
    'focus-color',
    'focus-width',
    'duration-reflow',
    'easing',
    'density-scale',
    'tile-padding',
  ];
  return Object.fromEntries(
    names.map((name) => [
      `--war-dash-${name}`,
      style?.getPropertyValue(`--war-dash-${name}`).trim() ?? '',
    ]),
  );
}
