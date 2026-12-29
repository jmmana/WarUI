/** What is said passes here: the page may change it, silence it or make it urgent. */
import { LiveRegionController } from '../../controllers/live-region.js';
import type { DashboardLanguageOptions } from './dashboard-language-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

interface Voiced {
  announce: boolean;
  live: LiveRegionController;
  speak(message: string): void;
  handleAnnouncement?: (message: string) => string;
  edits: Record<string, unknown>;
}

const getVoiced = (host: WarDashboardLayout) => host as unknown as Voiced;

/** Routes the element's announcements through the options; returns how to undo it. */
export function applyAnnounceRules(
  host: WarDashboardLayout,
  options: DashboardLanguageOptions,
): () => void {
  const voiced = getVoiced(host);
  const { live } = voiced;
  const own = Object.getOwnPropertyDescriptor(live, 'announce');
  const say = live.announce.bind(live);
  let urgent: LiveRegionController | undefined;
  voiced.handleAnnouncement = (message) => {
    if (options.muteAnnouncements) return '';
    const answer = options.onAnnounce?.(message);
    if (answer === false) return '';
    return typeof answer === 'string' ? answer : message;
  };
  live.announce = (message: string) => {
    const said = voiced.handleAnnouncement!(message);
    if (!said) return;
    host.dispatchEvent(
      new CustomEvent('war-announcement', {
        detail: { message: said },
        bubbles: true,
        composed: true,
      }),
    );
    if (options.announcementPoliteness !== 'assertive') return say(said);
    urgent ??= new LiveRegionController(host, { politeness: 'assertive' });
    urgent.announce(said);
  };
  return () => {
    delete voiced.handleAnnouncement;
    if (own) Object.defineProperty(live, 'announce', own);
    else delete (live as { announce?: unknown }).announce;
    if (!urgent) return;
    urgent.hostDisconnected();
    host.removeController(urgent);
  };
}

/** Says the hidden panel events, which the element leaves silent. */
export function handlePanelEvents(
  host: WarDashboardLayout,
  formatText: (key: string, values: Record<string, unknown>) => string,
  signal: AbortSignal,
): void {
  const say = (key: string, values: Record<string, unknown>) =>
    getVoiced(host).speak(formatText(key, values));
  const getTitle = (id: string) => host.getPanel(id)?.title ?? id;
  for (const [type, key] of [
    ['war-hidden-panel-open', 'dashPanelOpened'],
    ['war-hidden-panel-close', 'dashPanelClosed'],
  ] as const)
    host.addEventListener(
      type,
      (event) => {
        const { id } = (event as CustomEvent<{ id: string }>).detail;
        say(key, { title: getTitle(id) });
      },
      { signal },
    );
  host.addEventListener(
    'war-panel-visibility-change',
    (event) => {
      const { hidden } = (event as CustomEvent<{ hidden: string[] }>).detail;
      say('dashHiddenCount', { count: hidden.length });
    },
    { signal },
  );
}
