import {
  messageText,
  lastSentenceEnd,
  simplifyForSpeech,
  type ChatStatus,
  type ChatMessage,
} from './chat-core.js';
import { formatChat, type WarChatMessages } from './chat-messages.js';
import type { AnnouncementKeyOrText } from './war-chat-internals.js';
import type { WarChatHost } from './war-chat-internals.js';
import { getWarChatInternals } from './war-chat-internals.js';
import { getChatStrings } from './chat-strings.js';

/** Writes a message to the live region. */
export function setAnnouncement(
  element: WarChatHost,
  key: AnnouncementKeyOrText,
  text: string,
  assertive = false,
) {
  if (typeof key === 'string' && element.announcements[key] === false) return;
  const now = Date.now();
  const last = getWarChatInternals(element).said.get(text);
  if (last !== undefined && now - last < 2000) return;
  getWarChatInternals(element).said.set(text, now);
  if (assertive) element.assertive = text;
  else element.polite = text;
  // Clear on the next frame so an identical later message is announced again.
  setTimeout(() => {
    if (assertive) element.assertive = '';
    else element.polite = '';
  }, 1000);
}

/** Announces message changes to assistive technology. */
export function updateAnnouncements(element: WarChatHost) {
  const t = getChatStrings(element);
  const mode = element.announce;
  const seenIds = new Set<string>();
  for (const m of element.messages) {
    seenIds.add(m.id);
    const prev = getWarChatInternals(element).snapshot.get(m.id);
    const text = messageText(m);
    const tools = m.parts
      .filter((p) => p.type === 'tool')
      .map((p) => (p.type === 'tool' ? `${p.name}:${p.state}` : ''));
    const now = Date.now();
    const entry = {
      status: m.status,
      spoken: prev?.spoken ?? 0,
      tools,
      at: prev?.at ?? 0,
    };
    if (!prev && !getWarChatInternals(element).initial) {
      if (m.role === 'user') setAnnouncement(element, 'sent', t.announceSent);
    }
    if (m.role === 'assistant') {
      if (
        m.status === 'pending' &&
        prev?.status !== 'pending' &&
        (prev || !getWarChatInternals(element).initialRender)
      )
        setAnnouncement(element, 'thinking', t.announceThinking);
      announceToolChanges(m, prev, element, t);
      announceSentences(mode, m, text, entry, now, element, t);
      announceStatusChange(prev, m, mode, text, entry, element, t);
    }
    getWarChatInternals(element).snapshot.set(m.id, entry);
  }
  for (const id of [...getWarChatInternals(element).snapshot.keys()])
    if (!seenIds.has(id)) getWarChatInternals(element).snapshot.delete(id);
}

/** Announces tools that started or finished since the last snapshot. */
function announceToolChanges(
  m: ChatMessage,
  prev:
    | { status: ChatStatus; spoken: number; tools: string[]; at: number }
    | undefined,
  element: WarChatHost,
  t: WarChatMessages,
) {
  for (const tool of m.parts) {
    if (tool.type !== 'tool') continue;
    const was = prev?.tools.includes(`${tool.name}:${tool.state}`);
    if (was) continue;
    if (tool.state === 'running')
      setAnnouncement(
        element,
        'toolStart',
        formatChat(t.announceToolStart, {
          tool: element.toolLabels[tool.name]?.label ?? tool.name,
        }),
      );
    if (tool.state === 'done' || tool.state === 'error')
      setAnnouncement(
        element,
        'toolEnd',
        formatChat(t.announceToolEnd, {
          tool: element.toolLabels[tool.name]?.label ?? tool.name,
        }),
      );
  }
}

/** Announces newly completed sentences of a streaming reply. */
function announceSentences(
  mode: string,
  m: ChatMessage,
  text: string,
  entry: { status: ChatStatus; spoken: number; tools: string[]; at: number },
  now: number,
  element: WarChatHost,
  t: WarChatMessages,
) {
  if (mode === 'sentences' && m.status === 'streaming') {
    const end = lastSentenceEnd(text);
    if (end > entry.spoken && now - entry.at >= 1000) {
      setAnnouncement(
        element,
        'complete',
        simplifyForSpeech(
          text.slice(entry.spoken, end),
          element.announceMaxLength,
          t.announceContinues,
        ),
      );
      entry.spoken = end;
      entry.at = now;
    }
  }
}

/** Announces completion, stop and error of a reply. */
function announceStatusChange(
  prev:
    | { status: ChatStatus; spoken: number; tools: string[]; at: number }
    | undefined,
  m: ChatMessage,
  mode: string,
  text: string,
  entry: { status: ChatStatus; spoken: number; tools: string[]; at: number },
  element: WarChatHost,
  t: WarChatMessages,
) {
  if (prev && prev.status !== m.status) {
    if (m.status === 'complete' && mode !== 'off') {
      const rest = mode === 'sentences' ? text.slice(entry.spoken) : text;
      const spoken = simplifyForSpeech(
        rest,
        element.announceMaxLength,
        t.announceContinues,
      );
      if (spoken) setAnnouncement(element, 'complete', spoken);
    }
    if (m.status === 'stopped')
      setAnnouncement(element, 'stopped', t.announceStopped);
    if (m.status === 'error')
      setAnnouncement(
        element,
        'error',
        formatChat(t.announceError, {
          error: m.error ?? t.errorFallback,
        }),
        true,
      );
  }
}

/** Starts or stops the still-working notice. */
export function syncStillWorking(element: WarChatHost) {
  const want = element.generating && element.stillWorkingMs > 0;
  if (want && !getWarChatInternals(element).stillTimer) {
    getWarChatInternals(element).stillTimer = setInterval(() => {
      if (element.generating)
        setAnnouncement(
          element,
          'stillWorking',
          getChatStrings(element).announceStillWorking,
        );
    }, element.stillWorkingMs);
  } else if (!want && getWarChatInternals(element).stillTimer) {
    clearInterval(getWarChatInternals(element).stillTimer);
    getWarChatInternals(element).stillTimer = undefined;
  }
}
