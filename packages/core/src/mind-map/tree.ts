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

export {
  deleteTopic,
  insertTopic,
  keepCollapsed,
  relocateTopic,
} from './tree-edit.js';

/** The link when it is safe to open, or undefined. */
export function getSafeLink(link: string | undefined): string | undefined {
  const text = link?.trim();
  return text && /^(https?:\/\/|mailto:)\S+$/i.test(text) ? text : undefined;
}
