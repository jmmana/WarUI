/**
 * Temporary ids of cards the server has not named yet: what targets one waits for
 * the create and is rewritten with the real id. Reached through lazy code only.
 */
import { getViews } from './data-fields.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';

interface Temps {
  readonly ids: Set<string>;
  /** Resolves with the server's id, or nothing when the create failed. */
  readonly creating: Map<string, Promise<string | undefined>>;
  /** Temporary ids something was done to while they were being created. */
  readonly changed: Set<string>;
}

const boards = new WeakMap<KanbanHost, Temps>();
let made = 0;

function getTemps(host: KanbanHost): Temps {
  let temps = boards.get(host);
  if (!temps)
    boards.set(
      host,
      (temps = { ids: new Set(), creating: new Map(), changed: new Set() }),
    );
  return temps;
}

/** Returns a new temporary id, by `generateTempId` or with the `tmp-` prefix. */
export function createTempId(host: KanbanHost): string {
  made += 1;
  const id =
    host.generateTempId?.() ?? `tmp-${Date.now().toString(36)}-${made}`;
  getTemps(host).ids.add(id);
  return id;
}

/** Tells whether an id is one the board made up for a card not saved yet. */
export function isTempId(host: KanbanHost, id: string): boolean {
  return Boolean(boards.get(host)?.ids.has(id));
}

/** Tells whether something was done to a card while it was being created. */
export function isChangedTemp(host: KanbanHost, id: string): boolean {
  return Boolean(boards.get(host)?.changed.has(id));
}

/** Remembers the id the server gave, and tells the app. */
function handleCreated(
  host: KanbanHost,
  tempId: string,
  result: unknown,
): string {
  const [card] = result ? getViews(host, [result as KanbanCard]) : [];
  const id = typeof card?.id === 'string' ? card.id : tempId;
  if (id === tempId) return id;
  const detail = { tempId, id };
  host.onIdReconciled?.(detail);
  host.emit('id-reconciled', detail);
  return id;
}

/** Makes one adapter call, after the create of the card it targets when there is one. */
export function handleQueuedCall(
  host: KanbanHost,
  method: string,
  params: unknown,
  send: (params: unknown) => Promise<unknown>,
): Promise<unknown> {
  const id =
    typeof params === 'string' ? params : (params as { id: string }).id;
  if (!isTempId(host, id)) return send(params);
  const temps = getTemps(host);
  const known = temps.creating.get(id);
  if (method === 'createItem' && !known) {
    const sent = send(params);
    temps.creating.set(
      id,
      sent.then(
        (result) => handleCreated(host, id, result),
        () => undefined,
      ),
    );
    return sent;
  }
  if (!known) return send(params);
  temps.changed.add(id);
  return known.then((real) => {
    if (real === undefined) {
      host.emit('mutations-discarded', { tempId: id, method });
      return undefined;
    }
    return send(
      typeof params === 'string'
        ? real
        : { ...(params as object), id: real },
    );
  });
}
