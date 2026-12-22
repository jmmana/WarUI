/** Pure, immutable operations on the topic tree of a mind map. */
import type { WarMindMapTopic, WarMindMapTopicPatch } from './types.js';

const OPTIONAL = ['note', 'link', 'icon', 'color'] as const;
/** Deeper input is cut, so that hostile data cannot overflow the stack. */
const MAX_DEPTH = 100;

export interface MindMapPlace {
  topic: WarMindMapTopic;
  parent: WarMindMapTopic | undefined;
  /** Position among the children of the parent. */
  index: number;
  /** The topics from the root down to the parent. */
  ancestors: WarMindMapTopic[];
}

/** Gives ids that are not yet in `used`. */
export function createIdSource(used: Set<string>): () => string {
  let next = 1;
  return () => {
    while (used.has(`topic-${next}`)) next++;
    used.add(`topic-${next}`);
    return `topic-${next}`;
  };
}

/** Every topic of the tree, parents before children. */
export function listTopics(root: WarMindMapTopic): WarMindMapTopic[] {
  return [root, ...(root.children ?? []).flatMap(listTopics)];
}

/** Copies one input object to a clean topic without its children. */
function readFields(source: Record<string, unknown>): WarMindMapTopic {
  const text = typeof source.text === 'string' ? source.text : '';
  const topic: WarMindMapTopic = { id: '', text };
  if (typeof source.id === 'string') topic.id = source.id;
  for (const key of OPTIONAL) {
    const value = source[key];
    if (typeof value === 'string' && value) topic[key] = value;
  }
  if (source.collapsed === true) topic.collapsed = true;
  return topic;
}

/** Reads untrusted data (object or JSON text) as a tree with unique ids. */
export function readMindMap(input: unknown): WarMindMapTopic {
  let data = input;
  if (typeof input === 'string') {
    try {
      data = JSON.parse(input);
    } catch {
      data = undefined;
    }
  }
  const missing: WarMindMapTopic[] = [];
  const used = new Set<string>();
  const read = (source: unknown, depth: number): WarMindMapTopic => {
    const object = (source ?? {}) as Record<string, unknown>;
    const topic = readFields(object);
    if (!topic.id || used.has(topic.id)) missing.push(topic);
    else used.add(topic.id);
    const children = Array.isArray(object.children) ? object.children : [];
    if (children.length && depth < MAX_DEPTH)
      topic.children = children
        .filter((child) => child && typeof child === 'object')
        .map((child) => read(child, depth + 1));
    return topic;
  };
  const root = read(data, 0);
  const nextId = createIdSource(used);
  for (const topic of missing) topic.id = nextId();
  return root;
}

/** Where a topic is in the tree, or undefined. */
export function findTopic(
  root: WarMindMapTopic,
  id: string,
  ancestors: WarMindMapTopic[] = [],
): MindMapPlace | undefined {
  if (root.id === id) {
    const parent = ancestors.at(-1);
    const index = parent?.children?.indexOf(root) ?? 0;
    return { topic: root, parent, index, ancestors };
  }
  for (const child of root.children ?? []) {
    const found = findTopic(child, id, [...ancestors, root]);
    if (found) return found;
  }
  return undefined;
}

/** A tree with one topic replaced; the untouched branches are shared. */
export function replaceTopic(
  root: WarMindMapTopic,
  id: string,
  change: (topic: WarMindMapTopic) => WarMindMapTopic,
): WarMindMapTopic {
  if (root.id === id) return change(root);
  if (!root.children) return root;
  const children = root.children.map((child) =>
    replaceTopic(child, id, change),
  );
  return children.every((child, i) => child === root.children![i])
    ? root
    : { ...root, children };
}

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

/** A tree with the changed properties of one topic; empty values are removed. */
export function patchTopic(
  root: WarMindMapTopic,
  id: string,
  patch: WarMindMapTopicPatch,
): WarMindMapTopic {
  return replaceTopic(root, id, (topic) => {
    const next: WarMindMapTopic = { ...topic, ...patch };
    for (const key of [...OPTIONAL, 'collapsed'] as const)
      if (!next[key]) delete next[key];
    const same = Object.keys({ ...topic, ...next }).every(
      (key) =>
        topic[key as keyof WarMindMapTopic] ===
        next[key as keyof WarMindMapTopic],
    );
    return same ? topic : next;
  });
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

/** The link when it is safe to open, or undefined. */
export function getSafeLink(link: string | undefined): string | undefined {
  const text = link?.trim();
  return text && /^(https?:\/\/|mailto:)\S+$/i.test(text) ? text : undefined;
}
