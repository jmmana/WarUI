/**
 * What the dashboard says about mode, locks and refusals. Polite messages go
 * through the element's own queue, so the latest one wins; refusals interrupt.
 */
import { LiveRegionController } from '../../controllers/live-region.js';
import { getLockKinds } from './dashboard-editing-indicator.js';
import { getSpeaker } from './dashboard-editing-messages.js';
import type {
  DashboardAnnouncer,
  DashboardEditingOptions,
  DashboardMessageKey,
} from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

const TEXT_KEYS: Record<DashboardMessageKey, string> = {
  editOn: 'dashEditOnCount',
  editOff: 'dashEditOffCount',
  lock: 'dashLocked',
  unlock: 'dashUnlockedMsg',
  denied: 'dashDenied',
  deniedPanel: 'dashDeniedPanel',
};

export interface DashboardVoice {
  announce(message: string, options?: { assertive?: boolean }): void;
  close(): void;
}

/** Creates the announcer of one dashboard. */
export function createDashboardAnnouncer(
  host: WarDashboardLayout,
  announcer: DashboardAnnouncer,
  options: DashboardEditingOptions,
): DashboardVoice {
  const abort = new AbortController();
  const urgent = new LiveRegionController(host, { politeness: 'assertive' });
  const announce: DashboardVoice['announce'] = (message, how) => {
    if (announcer.enabled === false || !host.announce) return;
    if (how?.assertive) urgent.announce(message);
    else getSpeaker(host).speak(message);
  };
  const format = (key: DashboardMessageKey, id?: string) => {
    const panels = host.getLayout();
    const defaults = options.defaults ?? {};
    const panel = id ? host.getPanel(id) : null;
    const values = {
      count: panels.length,
      locked: panels.filter((p) => getLockKinds(p, defaults).length).length,
      title: panel?.title ?? id ?? '',
    };
    const own = announcer.messages?.[key];
    if (own === undefined) return getSpeaker(host).text(TEXT_KEYS[key], values);
    return own.replace(/\{(\w+)\}/g, (all, name: string) =>
      String(values[name as keyof typeof values] ?? all),
    );
  };
  const on = (
    type: string,
    handle: (detail: { [key: string]: unknown }) => void,
  ) =>
    host.addEventListener(
      type,
      (event) => handle((event as CustomEvent).detail),
      { signal: abort.signal },
    );
  const deny = ({ id }: { [key: string]: unknown }) =>
    announce(format(id ? 'deniedPanel' : 'denied', id as string | undefined), {
      assertive: true,
    });
  on('war-mode-change', ({ mode }) =>
    announce(format(mode === 'edit' ? 'editOn' : 'editOff')),
  );
  on('war-panel-lock-change', ({ id, locked }) =>
    announce(format(locked ? 'lock' : 'unlock', id as string)),
  );
  on('war-permission-denied', deny);
  on('war-action-rejected', deny);
  return {
    announce,
    close() {
      abort.abort();
      urgent.hostDisconnected();
      host.removeController(urgent);
    },
  };
}
