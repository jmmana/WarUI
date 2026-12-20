import { WordIndex, type WordPlacement } from './word-layout.js';
import type { WarWordCloudWord, WarWordCloudStats } from './word-cloud-types.js';
import type { WarWordCloud } from './war-word-cloud.js';

/** Private members of WarWordCloud that the split behavior classes reach through the host view. */
export interface WordCloudInternals {
  wordIndex: WordIndex | undefined;
  placements: Map<string, WordPlacement>;
  entries: WarWordCloudWord[];
  stats: WarWordCloudStats;
  collect: (records: unknown[]) => WarWordCloudWord[];
  fold: (word: string) => string;
  categories: string[];
  signature: string;
  layoutDone: boolean;
  plan: () => void;
  reportedLayout: string;
}

/** The public surface of WarWordCloud plus its private members. */
export type WordCloudHost = Pick<WarWordCloud, keyof WarWordCloud> & WordCloudInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getWordCloudHost(element: unknown): WordCloudHost {
  return element as WordCloudHost;
}
