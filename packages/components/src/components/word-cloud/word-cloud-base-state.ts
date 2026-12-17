import { WarWordCloudBaseDataProperties } from './word-cloud-base-data-properties.js';
import type { WarWordCloudWord, WarWordCloudStats } from './word-cloud-types.js';
import { type WordPlacement, WordIndex } from './word-layout.js';

/** Private state shared by every part of the word cloud. */
export abstract class WarWordCloudBaseState extends WarWordCloudBaseDataProperties {
  private entries: WarWordCloudWord[] = [];
  private stats: WarWordCloudStats = {
    tokens: 0,
    unique: 0,
    shown: 0,
    hidden: 0,
    placed: 0,
    unplaced: 0,
    total: 0,
  };
  private placements = new Map<string, WordPlacement>();
  private signature = '';
  private categories: string[] = [];
  private wordIndex: WordIndex | undefined;
  private layoutDone = false;
  private reportedLayout = '';
}
