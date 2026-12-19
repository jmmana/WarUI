import type { PropertyDeclarations } from 'lit';

import { field } from '../chart-kit/chart-element.js';

import { type WarWordCloudScale } from './word-layout.js';

import { type WarWordCloudWord } from './word-cloud-types.js';

import { WarWordCloudBaseLayoutProperties } from './word-cloud-base-layout-properties.js';

/** Words, corpus, field names, scale, stop words and merge properties of the word cloud. */
export abstract class WarWordCloudBaseDataProperties extends WarWordCloudBaseLayoutProperties {
  static override properties: PropertyDeclarations = {
    words: { attribute: false },
    corpus: { type: String },
    categoryField: { type: String, attribute: 'category-field' },
    deltaField: { type: String, attribute: 'delta-field' },
    hrefField: { type: String, attribute: 'href-field' },
    scale: { type: String },
    removeStopWords: { type: Boolean, attribute: 'remove-stop-words' },
    stopWords: { attribute: false },
    includeWords: { attribute: false },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    foldDiacritics: { type: Boolean, attribute: 'fold-diacritics' },
    mergeDuplicates: { type: Boolean, attribute: 'merge-duplicates' },
  };

  /** Same as `data`; wins over it when set. */
    declare words: WarWordCloudWord[] | undefined;
  /** Raw prose; words are counted from it instead of `data`. */
    declare corpus: string;
  declare categoryField: string;
  declare deltaField: string;
  /** Field holding a link opened when the word is activated. */
    declare hrefField: string;
  declare scale: WarWordCloudScale;
  declare removeStopWords: boolean;
  declare stopWords: string[];
  /** When set, only these words are kept. */
    declare includeWords: string[] | undefined;
  declare caseSensitive: boolean;
  declare foldDiacritics: boolean;
  declare mergeDuplicates: boolean;

  constructor() {
    super();
    this.categoryField = 'category';
    this.deltaField = 'delta';
    this.hrefField = '';
    this.corpus = '';
    this.scale = 'sqrt';
    this.removeStopWords = false;
    this.stopWords = [];
    this.caseSensitive = false;
    this.foldDiacritics = false;
    this.mergeDuplicates = true;
  }
}
