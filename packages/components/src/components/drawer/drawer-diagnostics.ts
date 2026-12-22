import type * as Status from './features/status.js';
import { devWarn } from '../../base/dev-warn.js';
import type { DrawerHost } from './drawer-host.js';
import type { WarDrawer } from './war-drawer.js';

/** Computes a11yReport for WarDrawer. */
export function a11yReport(host: DrawerHost): readonly string[] {
  return [...host.diagnosed];
}

/** Executes diagnose for WarDrawer. */
export function diagnose(host: DrawerHost): void {
  if (host.a11yWarnings === 'off') return;
  const issues: [string, string, boolean][] = [
    [
      'WAR-DRAWER-A11Y-001',
      'a modal drawer needs an accessible name: set label or heading.',
      host.mode === 'temporary' && !host.label && !host.heading,
    ],
    [
      'WAR-DRAWER-A11Y-002',
      'with no close button and no Escape, keyboard users cannot dismiss the drawer.',
      host.mode === 'temporary' && host.noCloseButton && host.noEscapeClose,
    ],
    [
      'WAR-DRAWER-A11Y-003',
      'initial-focus="none" leaves focus outside a modal drawer.',
      host.mode === 'temporary' && host.initialFocus === 'none',
    ],
  ];
  for (const [code, message, failing] of issues) {
    if (!failing) host.diagnosed.delete(code);
    else if (!host.diagnosed.has(code)) {
      host.diagnosed.add(code);
      devWarn('war-drawer', `${code}: ${message}`);
      host.emit('a11y-warning', {
        code,
        message,
        docs: `https://ui.warlockcode.com/components/drawer#${code.toLowerCase()}`,
      });
    }
  }
}

/** Executes syncTestIds for WarDrawer. */
export function syncTestIds(host: DrawerHost): void {
  host.feature<typeof Status>('status')?.syncTestIds(host as unknown as WarDrawer);
}

/** Executes warnConfiguration for WarDrawer. */
export function warnConfiguration(host: DrawerHost): void {
  const gestures = host.swipeToClose || host.edgeSwipe;
  if (gestures && host.mode === 'permanent')
    devWarn('war-drawer', 'gestures are ignored in permanent mode.');
  if (host.contentBehavior !== 'overlay' && host.mode !== 'persistent')
    devWarn('war-drawer', 'content-behavior needs mode="persistent".');
  if (host.fullscreen && host.snapPoints)
    devWarn('war-drawer', 'fullscreen overrides snap-points.');
  if (host.expandOnHover && !host.collapsed)
    devWarn('war-drawer', 'expand-on-hover has no effect unless collapsed.');
  if (!host.label)
    devWarn('war-drawer', 'add a `label` so screen readers can name the drawer.');
}
