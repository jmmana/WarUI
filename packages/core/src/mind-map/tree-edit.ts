/** The operations that only editing needs; re-exported by `tree.js`. */
import { findTopic, listTopics, replaceTopic } from './tree.js';
import type { WarMindMapTopic } from './types.js';

/** A topic with these children; none at all drops the property. */
function withChildren(
  topic: WarMindMapTopic,
  children: WarMindMapTopic[],
): WarMindMapTopic {
  const next = { ...topic, children };
  if (!children.length) {
    delete (next as WarMindMapTopic).children;
    delete next.collapsed;
  }
  return next;
}

/** A tree with a new child at `index` (at the end when omitted); opens the parent. */
export function insertTopic(
  root: WarMindMapTopic,
  parentId: string,
  topic: WarMindMapTopic,
  index?: number,
): WarMindMapTopic {
  return replaceTopic(root, parentId, (parent) => {
    const children = [...(parent.children ?? [])];
    children.splice(index ?? children.length, 0, topic);
    const next = withChildren(parent, children);
    delete next.collapsed;
    return next;
  });
}

/** A tree without the topic and its subtopics; the root stays. */
export function deleteTopic(
  root: WarMindMapTopic,
  id: string,
): WarMindMapTopic {
  const parent = findTopic(root, id)?.parent;
  if (!parent) return root;
  return replaceTopic(root, parent.id, (topic) =>
    withChildren(
      topic,
      topic.children!.filter((child) => child.id !== id),
    ),
  );
}

/**
 * A tree with a topic moved under `parentId` at `index`, counted without the
 * moved topic. Returns the same tree when the move is not possible.
 */
export function relocateTopic(
  root: WarMindMapTopic,
  id: string,
  parentId: string,
  index?: number,
): WarMindMapTopic {
  const from = findTopic(root, id);
  const to = findTopic(root, parentId);
  if (!from?.parent || !to || findTopic(from.topic, parentId)) return root;
  const rest = (to.topic.children ?? []).filter((child) => child.id !== id);
  const at = Math.max(0, Math.min(index ?? rest.length, rest.length));
  if (from.parent.id === parentId && at === from.index) return root;
  return insertTopic(deleteTopic(root, id), parentId, from.topic, at);
}

/** `target` with the open and closed state of the topics of `current`. */
export function keepCollapsed(
  target: WarMindMapTopic,
  current: WarMindMapTopic,
): WarMindMapTopic {
  const state = new Map(listTopics(current).map((t) => [t.id, t.collapsed]));
  const apply = (topic: WarMindMapTopic): WarMindMapTopic => {
    const next = { ...topic };
    if (state.has(topic.id)) {
      if (state.get(topic.id)) next.collapsed = true;
      else delete next.collapsed;
    }
    if (topic.children) next.children = topic.children.map(apply);
    return next;
  };
  return apply(target);
}
