/** Keyboard movement over the placed topics, as in a tree but following the picture. */
import type { MindMapBox } from '@warlockcode/warui-core/mind-map/layout';
import {
  findTopic,
  getSafeLink,
  listTopics,
} from '@warlockcode/warui-core/mind-map/tree';
import type { MindMapBase } from './mind-map-base.js';

const DIRECTIONS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export type ArrowRole = 'child' | 'parent' | 'previous' | 'next';

/** What an arrow key means for a topic, given where its branch grows. */
export function getArrowRole(
  key: string,
  box: MindMapBox,
): ArrowRole | undefined {
  const direction = DIRECTIONS[key];
  if (!direction) return undefined;
  const [dx, dy] = direction;
  if (box.side === 'root') return 'child';
  const along = box.side === 'down' ? dy : box.side === 'right' ? dx : -dx;
  if (along) return along > 0 ? 'child' : 'parent';
  return (box.side === 'down' ? dx : dy) < 0 ? 'previous' : 'next';
}

/** The nearest topic of the same level and side, before or after in the picture. */
function getNeighbor(
  host: MindMapBase,
  id: string,
  step: -1 | 1,
): string | undefined {
  const boxes = host.canvas.placement!.boxes;
  const box = boxes.get(id)!;
  const axis = box.side === 'down' ? 'x' : 'y';
  const row = [...boxes]
    .filter(([, other]) => other.depth === box.depth && other.side === box.side)
    .sort((a, b) => a[1][axis] - b[1][axis]);
  return row[row.findIndex(([other]) => other === id) + step]?.[0];
}

/** The first child that lies in the direction of an arrow; unfolds a folded topic. */
function getChild(
  host: MindMapBase,
  id: string,
  key: string,
): string | undefined {
  const topic = findTopic(host.root, id)!.topic;
  if (topic.collapsed) {
    host.setCollapsed(id, false);
    return undefined;
  }
  const boxes = host.canvas.placement!.boxes;
  const [dx, dy] = DIRECTIONS[key]!;
  const from = boxes.get(id)!;
  return (topic.children ?? []).find((child) => {
    const box = boxes.get(child.id);
    if (!box) return false;
    if (box.side === 'down') return dy > 0;
    return dx > 0 ? box.x > from.x : dx < 0 && box.x < from.x;
  })?.id;
}

/** The topic an arrow key leads to. */
function getArrowTarget(
  host: MindMapBase,
  id: string,
  key: string,
): string | undefined {
  const box = host.canvas.placement?.boxes.get(id);
  const role = box && getArrowRole(key, box);
  if (!role) return undefined;
  if (role === 'child') return getChild(host, id, key);
  if (role === 'parent') return box.parentId;
  return getNeighbor(host, id, role === 'previous' ? -1 : 1);
}

/** The next topic whose text starts with a typed letter. */
function getByLetter(
  host: MindMapBase,
  id: string,
  letter: string,
): string | undefined {
  const boxes = host.canvas.placement?.boxes;
  const topics = listTopics(host.root).filter((topic) => boxes?.has(topic.id));
  const at = topics.findIndex((topic) => topic.id === id);
  const wanted = letter.toLocaleLowerCase();
  return [...topics.slice(at + 1), ...topics.slice(0, at + 1)].find((topic) =>
    host.getName(topic).toLocaleLowerCase().startsWith(wanted),
  )?.id;
}

/** Zoom keys, folding and links; true when the key was used. */
function handleViewKey(
  host: MindMapBase,
  id: string,
  event: KeyboardEvent,
): boolean {
  const topic = findTopic(host.root, id)!.topic;
  const link = getSafeLink(topic.link);
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    if (link) window.open(link, '_blank', 'noopener,noreferrer');
    return true;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  if (event.key === ' ') host.setCollapsed(id, !topic.collapsed);
  else if (event.key === '+' || event.key === '=') host.zoomIn();
  else if (event.key === '-') host.zoomOut();
  else if (event.key === '0') host.fit();
  else return false;
  return true;
}

/** Handles the keys that read and move; true when the key was used. */
export function handleNavigationKey(
  host: MindMapBase,
  id: string,
  event: KeyboardEvent,
): boolean {
  if (event.altKey) return false;
  let target: string | undefined;
  if (event.key in DIRECTIONS) {
    if (event.ctrlKey || event.metaKey) return false;
    target = getArrowTarget(host, id, event.key);
  } else if (event.key === 'Home') target = host.root.id;
  else if (event.key === 'End')
    target = [...(host.canvas.placement?.boxes.keys() ?? [])].at(-1);
  else if (handleViewKey(host, id, event)) return true;
  else if (event.ctrlKey || event.metaKey || !/^\p{L}$/u.test(event.key))
    return false;
  else target = getByLetter(host, id, event.key);
  if (target) host.ui.pending = host.focusTopic(target);
  return true;
}
