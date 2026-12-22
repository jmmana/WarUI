/** `group`: skeletons of one name load and shimmer together. */
import { getSkeletonHost } from '../skeleton-host.js';
import type { WarSkeleton } from '../war-skeleton.js';

/** Skeletons that share a `group` name, keyed by that name. */
const groups = new Map<string, Set<WarSkeleton>>();

/** Takes a skeleton out of a named group, dropping the group when empty. */
function handleGroupLeave(name: string, member: WarSkeleton): void {
  const set = groups.get(name);
  if (!set) return;
  set.delete(member);
  if (!set.size) groups.delete(name);
}

/** Joins the group named by `group`, leaving the previous one. */
export function sync(element: WarSkeleton): void {
  const host = getSkeletonHost(element);
  const name = host.group?.trim() || undefined;
  if (host.joinedGroup === name) return;
  if (host.joinedGroup) handleGroupLeave(host.joinedGroup, element);
  host.joinedGroup = name;
  if (!name) return;
  let set = groups.get(name);
  if (!set) groups.set(name, (set = new Set()));
  set.add(element);
}

/** Leaves the group when the element disconnects. */
export function handleLeave(element: WarSkeleton): void {
  const host = getSkeletonHost(element);
  if (host.joinedGroup) handleGroupLeave(host.joinedGroup, element);
  host.joinedGroup = undefined;
}

/** Copies a user-driven `loading` change to the other members of the group. */
export function handlePropagate(element: WarSkeleton): void {
  const host = getSkeletonHost(element);
  if (host.fromGroup) {
    host.fromGroup = false;
    return;
  }
  if (!host.joinedGroup) return;
  for (const peer of groups.get(host.joinedGroup) ?? []) {
    if (peer === element) continue;
    const target = getSkeletonHost(peer);
    if (target.loading === host.loading) continue;
    target.fromGroup = true;
    target.loading = host.loading;
  }
}
