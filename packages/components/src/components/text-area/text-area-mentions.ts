import {
  type WarTextAreaResolvedMention,
  resolveMentionsFromText,
} from './text-area-collaboration-helpers.js';
import { getNormalizedMentionTriggers } from './text-area-editing-helpers.js';
import type { WarTextAreaMentionsChangeDetail } from './text-area-feature-event-types.js';
import { nothing, type TemplateResult } from 'lit';
import type { WarTextAreaHost } from './text-area-host.js';
import { loadFeature } from '../../base/features.js';
import type * as Mentions from './features/mentions.js';

/** Resolves all mentions present in the text into stable IDs and display metadata. */
export function resolveMentions(
  host: WarTextAreaHost,
): readonly WarTextAreaResolvedMention[] {
  const activeTriggers = getNormalizedMentionTriggers(
    host.triggers,
    host.mentions.length > 0,
  );
  return resolveMentionsFromText(
    host.value,
    host.mentionTokens,
    host.mentions,
    activeTriggers,
  );
}

/** Emit mentions if changed for the text area. */
export function emitMentionsIfChanged(host: WarTextAreaHost): void {
  const resolved = host.resolveMentions();
  const key = JSON.stringify(
    resolved.map((m) => [
      m.id,
      m.label,
      m.occurrences.length,
      m.renamed ?? false,
      m.deleted ?? false,
    ]),
  );
  if (key === host.lastResolvedMentionsKey) return;
  host.lastResolvedMentionsKey = key;
  host.emit<WarTextAreaMentionsChangeDetail>('text-area-mentions-change', {
    mentions: resolved,
    ids: resolved.map((m) => m.id),
  });
}


/** The caret of the newest edit made while the mention code is on its way. */
const pending = new WeakMap<WarTextAreaHost, number>();

/** Opens, filters or closes the suggestion menu at the caret; its code arrives with `mentions` or `triggers`. */
export function updateMentionState(host: WarTextAreaHost, caret: number): void {
  const loaded = host.feature<typeof Mentions>('mentions');
  if (loaded) return loaded.updateMentionState(host, caret);
  if (host.mentions.length === 0 && host.triggers.length === 0) return;
  const queued = pending.has(host);
  pending.set(host, caret);
  if (!queued) void loadMentionState(host);
}

/** Applies the newest edit once the code is there, unless the field can no longer take it. */
async function loadMentionState(host: WarTextAreaHost): Promise<void> {
  const late = await loadFeature<typeof Mentions>(host, 'mentions');
  const caret = pending.get(host)!;
  pending.delete(host);
  if (host.isConnected && !host.isEffectivelyDisabled && !host.readOnly) late?.updateMentionState(host, caret);
}

/** Filters the open menu again after the items changed. */
export function handleRefreshActiveMentionItems(host: WarTextAreaHost): void {
  host.feature<typeof Mentions>('mentions')?.handleRefreshActiveMentionItems(host);
}

/** Renders the suggestion menu; only the loaded code can open it. */
export function renderMentionList(host: WarTextAreaHost): typeof nothing | TemplateResult<1> {
  return host.feature<typeof Mentions>('mentions')?.renderMentionList(host) ?? nothing;
}
