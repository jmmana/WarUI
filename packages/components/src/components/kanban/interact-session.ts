import type { LiftOrigin } from './interact-live.js';
import { DiagramHistory } from '@warlockcode/warui-core/diagram/history';
import type { LiveRegionController } from '../../controllers/live-region.js';
import type { KanbanHost } from './kanban-host.js';

/** A keyboard drop position: column, lane and place among the cards that stay. */
export interface Position {
  column: number;
  lane: number;
  at: number;
}

/** What the interaction feature keeps for one board. */
export interface Session {
  readonly live: LiveRegionController;
  /** Interrupts, for a change that failed. */
  readonly alert: LiveRegionController;
  history: DiagramHistory | undefined;
  /** Start of a shift range selection. */
  anchorId: string | undefined;
  /** True while cards are being moved with the keyboard. */
  lifted: boolean;
  /** Where the lifted cards stood. */
  origins: readonly LiftOrigin[];
  /** True while a live move redraws the card it moved. */
  isCommitting?: boolean;
  /** Where the lifted cards would drop. */
  position: Position;
}

const sessions = new WeakMap<KanbanHost, Session>();

/** Stores the live region of a board when its interaction starts. */
export function createSession(
  host: KanbanHost,
  live: LiveRegionController,
  alert: LiveRegionController,
): void {
  sessions.set(host, {
    live,
    alert,
    history: undefined,
    anchorId: undefined,
    lifted: false,
    origins: [],
    position: { column: 0, lane: 0, at: 0 },
  });
}

/** Returns the interaction state of a board. */
export function getSession(host: KanbanHost): Session {
  return sessions.get(host)!;
}

/** Tells a screen reader what happened. */
export function setAnnouncement(host: KanbanHost, message: string): void {
  sessions.get(host)?.live.announce(message);
}
