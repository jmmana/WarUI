/** Skeletons that share a `group` name, keyed by that name. */
const groups = new Map<string, Set<object>>();

export function joinGroup<T extends object>(name: string, member: T): void {
  let set = groups.get(name);
  if (!set) groups.set(name, (set = new Set()));
  set.add(member);
}

export function leaveGroup(name: string, member: object): void {
  const set = groups.get(name);
  if (!set) return;
  set.delete(member);
  if (!set.size) groups.delete(name);
}

export function peersOf<T extends object>(name: string, member: T): T[] {
  return [...(groups.get(name) ?? [])].filter((peer) => peer !== member) as T[];
}
