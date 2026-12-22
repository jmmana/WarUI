/** One topic of a mind map, with its subtopics. */
export interface WarMindMapTopic {
  /** Unique in the map; a missing or repeated id is replaced when the value is read. */
  id: string;
  text: string;
  note?: string;
  /** Opened only when it starts with `http:`, `https:` or `mailto:`. */
  link?: string;
  /** A short text drawn before the topic, such as an emoji. */
  icon?: string;
  /** Any CSS colour; the topic and its subtopics take it. */
  color?: string;
  collapsed?: boolean;
  children?: WarMindMapTopic[];
}

/** Where the branches grow from the central topic. */
export type WarMindMapLayout = 'both' | 'right' | 'left' | 'down';

/** Why the value changed. */
export type WarMindMapChangeReason =
  | 'add'
  | 'rename'
  | 'remove'
  | 'move'
  | 'update'
  | 'toggle'
  | 'undo'
  | 'redo'
  | 'import';

export type WarMindMapOutlineFormat = 'markdown' | 'text';

export type WarMindMapImageFormat = 'svg' | 'png';

/** The properties of a topic that can be changed in place. */
export type WarMindMapTopicPatch = Partial<
  Omit<WarMindMapTopic, 'id' | 'children'>
>;
