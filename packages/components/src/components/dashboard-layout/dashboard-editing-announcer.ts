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

type OwnKey =
  'editOn' | 'editOff' | 'lock' | 'unlock' | 'denied' | 'deniedPanel';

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

const getFilledText = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, name: string) =>
    String(values[name] ?? all),
  );

type Values = { [key: string]: unknown };

/** Creates the function that says a message, politely or at once. */
function createAnnounce(
  host: WarDashboardLayout,
  announcer: DashboardAnnouncer,
  urgent: LiveRegionController,
): DashboardVoice['announce'] {
  return (message, how) => {
    if (announcer.enabled === false || !host.announce) return;
    if (!how?.assertive) return getSpeaker(host).speak(message);
    // The language rules may change or stop what is said.
    const said = getSpeaker(host).handleAnnouncement?.(message) ?? message;
    if (!said) return;
    urgent.announce(said);
    // As the element's own messages do, for a page that shows a transcript.
    host.dispatchEvent(
      new CustomEvent('war-announce', {
        detail: { message: said, assertive: true },
        bubbles: true,
        composed: true,
      }),
    );
  };
}

/** Sets the page's texts over the element's own; `handleRestore` undoes it. */
function setSpeakerTexts(
  host: WarDashboardLayout,
  announcer: DashboardAnnouncer,
) {
  const speaker = getSpeaker(host);
  const own = Object.getOwnPropertyDescriptor(speaker, 'text');
  const base = speaker.text.bind(host);
  speaker.text = (key, values) => {
    const name = ELEMENT_KEYS[key];
    const text = name && announcer.messages?.[name];
    return text === undefined ? base(key, values) : getFilledText(text, values ?? {});
  };
  const handleRestore = () => {
    if (own) Object.defineProperty(speaker, 'text', own);
    else delete (speaker as Partial<typeof speaker>).text;
  };
  return { base, handleRestore };
}

/** Creates the function that builds one of the announcer's own messages. */
function createFormat(
  host: WarDashboardLayout,
  announcer: DashboardAnnouncer,
  options: DashboardEditingOptions,
  base: ReturnType<typeof setSpeakerTexts>['base'],
) {
  return (key: OwnKey, id?: string) => {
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
      : getFilledText(text, values);
  };
}

/** Handles the dashboard events that are said aloud, until `signal` aborts. */
function handleAnnouncedEvents(
  host: WarDashboardLayout,
  options: DashboardEditingOptions,
  announce: DashboardVoice['announce'],
  format: ReturnType<typeof createFormat>,
  signal: AbortSignal,
): void {
  const on = (type: string, handle: (detail: Values) => void) =>
    host.addEventListener(
      type,
      (event) => handle((event as CustomEvent<Values>).detail),
      { signal },
    );
  const deny = ({ id }: Values) =>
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
}

/** Creates the announcer of one dashboard. */
export function createDashboardAnnouncer(
  host: WarDashboardLayout,
  announcer: DashboardAnnouncer,
  options: DashboardEditingOptions,
): DashboardVoice {
  const abort = new AbortController();
  const urgent = new LiveRegionController(host, { politeness: 'assertive' });
  const announce = createAnnounce(host, announcer, urgent);
  const { base, handleRestore } = setSpeakerTexts(host, announcer);
  const format = createFormat(host, announcer, options, base);
  handleAnnouncedEvents(host, options, announce, format, abort.signal);
  return {
    announce,
    close() {
      abort.abort();
      handleRestore();
      urgent.hostDisconnected();
      host.removeController(urgent);
    },
  };
}
