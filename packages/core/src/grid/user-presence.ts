export interface WarGridPresenceUser {
  readonly id: string;
  readonly name: string;
  readonly color: string;
  readonly cell?: { rowId: string; field: string };
  readonly lastSeen: number;
}

/** Presence tracker: users update where they are and expire after a timeout. */
export function createGridPresence(
  timeoutMs = 30000,
  now: () => number = Date.now,
  onPresenceChange?: (users: WarGridPresenceUser[]) => void,
) {
  const users = new Map<string, WarGridPresenceUser>();
  const live = () =>
    [...users.values()]
      .filter((u) => now() - u.lastSeen <= timeoutMs)
      .sort((a, b) => a.name.localeCompare(b.name));
  return {
    update(user: Omit<WarGridPresenceUser, 'lastSeen'>) {
      users.set(user.id, { ...user, lastSeen: now() });
      onPresenceChange?.(live());
    },
    leave(id: string) {
      users.delete(id);
      onPresenceChange?.(live());
    },
    getPresence: live,
    whoIsAt: (rowId: string, field: string) =>
      live()
        .filter((u) => u.cell?.rowId === rowId && u.cell.field === field)
        .map((u) => u.name),
  };
}
