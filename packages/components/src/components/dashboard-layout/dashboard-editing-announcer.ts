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

type OwnKey = 'editOn' | 'editOff' | 'lock' | 'unlock' | 'denied' | 'deniedPanel';

/** The element's own texts a page may replace too. */
const ELEMENT_KEYS: Record<string, DashboardMessageKey> = {
  dashDirty: 'dirty',
  dashClean: 'clean',
  dashGrab: 'grab',
  dashMoved: 'move',
  dashResized: 'resize',
  dashDropped: 'drop',
  dashCancelled: 'cancel',
  dashRejected: 'rejected',
  dashLocked: 'blocked',
};

const TEXT_KEYS: Record<OwnKey, string> = {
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

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, name: string) =>
    String(values[name] ?? all),
  );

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
    if (!how?.assertive) return getSpeaker(host).speak(message);
    urgent.announce(message);
    // As the element's own messages do, for a page that shows a transcript.
    host.dispatchEvent(
      new CustomEvent('war-announce', {
        detail: { message, assertive: true },
        bubbles: true,
        composed: true,
      }),
    );
  };
  const speaker = getSpeaker(host);
  const own = Object.getOwnPropertyDescriptor(speaker, 'text');
  const base = speaker.text.bind(host);
  speaker.text = (key, values) => {
    const name = ELEMENT_KEYS[key];
    const text = name && announcer.messages?.[name];
    return text === undefined
      ? base(key, values)
      : fill(text, values ?? {});
  };
  const format = (key: OwnKey, id?: string) => {
    const panels = host.getLayout();
    const defaults = options.defaults ?? {};
    const panel = id ? host.getPanel(id) : null;
    const values = {
      count: panels.length,
      locked: panels.filter((p) => getLockKinds(p, defaults).length).length,
      title: panel?.title ?? id ?? '',
    };
    const text = announcer.messages?.[key];
    // `base`: the lock text is not the one of a refused move.
    return text === undefined
      ? base(TEXT_KEYS[key], values)
      : fill(text, values);
  };
  const on = (
    type: string,
    handle: (detail: { [key: string]: unknown }) => void,
  ) =>
    host.addEventListener(
      type,
      (event) =>
        handle((event as CustomEvent<{ [key: string]: unknown }>).detail),
      { signal: abort.signal },
    );
  const deny = ({ id }: { [key: string]: unknown }) =>
    announce(format(id ? 'deniedPanel' : 'denied', id as string | undefined), {
      assertive: true,
    });
  // Later than the element's own "Edit mode on", which the counts replace.
  on('war-mode-change', ({ mode }) =>
    queueMicrotask(() =>
      announce(format(mode === 'edit' ? 'editOn' : 'editOff')),
    ),
  );
  on('war-panel-lock-change', ({ id, locked }) => {
    const panel = host.getPanel(id as string);
    // A position or size lock is not `locked`, and is no unlock either.
    const isLocked = panel
      ? getLockKinds(panel, options.defaults ?? {}).length > 0
      : !!locked;
    announce(format(isLocked ? 'lock' : 'unlock', id as string));
  });
  on('war-permission-denied', deny);
  on('war-action-rejected', deny);
  return {
    announce,
    close() {
      abort.abort();
      if (own) Object.defineProperty(speaker, 'text', own);
      else delete (speaker as Partial<typeof speaker>).text;
      urgent.hostDisconnected();
      host.removeController(urgent);
    },
  };
}
