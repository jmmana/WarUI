/** `group`: skeletons of one name load and shimmer together. */
import { getSkeletonHost } from '../skeleton-host.js';
import { joinGroup, leaveGroup, peersOf } from '../skeleton-groups.js';
import type { WarSkeleton } from '../war-skeleton.js';

/** Joins the group named by `group`, leaving the previous one. */
export function sync(element: WarSkeleton): void {
  const host = getSkeletonHost(element);
  const name = host.group?.trim() || undefined;
  if (host.joinedGroup === name) return;
  if (host.joinedGroup) leaveGroup(host.joinedGroup, element);
  host.joinedGroup = name;
  if (name) joinGroup(name, element);
}

export function leave(element: WarSkeleton): void {
  const host = getSkeletonHost(element);
  if (host.joinedGroup) leaveGroup(host.joinedGroup, element);
  host.joinedGroup = undefined;
}

/** Copies a user-driven `loading` change to the other members of the group. */
export function propagate(element: WarSkeleton): void {
  const host = getSkeletonHost(element);
  if (host.fromGroup) {
    host.fromGroup = false;
    return;
  }
  if (!host.joinedGroup) return;
  for (const peer of peersOf<WarSkeleton>(host.joinedGroup, element)) {
    const target = getSkeletonHost(peer);
    if (target.loading === host.loading) continue;
    target.fromGroup = true;
    target.loading = host.loading;
  }
}
