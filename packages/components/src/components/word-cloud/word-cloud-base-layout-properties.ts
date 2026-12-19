import type { PropertyDeclarations } from 'lit';

import { type WarWordCloudOverflow, type WarWordCloudRotation, type WarWordCloudShape, type WarWordCloudSpiral } from './word-layout.js';

import { WarWordCloudBaseFontProperties } from './word-cloud-base-font-properties.js';

/** N-gram, word limits, spiral, padding, collision, rotation and shape properties of the word cloud. */
export abstract class WarWordCloudBaseLayoutProperties extends WarWordCloudBaseFontProperties {
  static override properties: PropertyDeclarations = {
    ngramSize: { type: Number, attribute: 'ngram-size' },
    maxWords: { type: Number, attribute: 'max-words' },
    minWeight: { type: Number, attribute: 'min-weight' },
    spiral: { type: String },
    padding: { type: Number },
    collisionMode: { type: String, attribute: 'collision-mode' },
    rotationMode: { type: String, attribute: 'rotation-mode' },
    angles: { attribute: false },
    rotationProbability: { type: Number, attribute: 'rotation-probability' },
    shape: { type: String },
    overflowStrategy: { type: String, attribute: 'overflow-strategy' },
    centerX: { type: Number, attribute: 'center-x' },
  };

  /** Counts runs of this many words in `corpus`. */
    declare ngramSize: number;
  declare maxWords: number;
  declare minWeight: number;
  declare spiral: WarWordCloudSpiral;
  declare padding: number;
  /** `hull` tests the turned outline of a word, `box` its straight bounding box. */
    declare collisionMode: 'box' | 'hull';
  declare rotationMode: WarWordCloudRotation;
  declare angles: number[] | undefined;
  /** Chance that a word is turned, from 0 to 1. */
    declare rotationProbability: number;
  declare shape: WarWordCloudShape;
  declare overflowStrategy: WarWordCloudOverflow;
  declare centerX: number;

  constructor() {
    super();
    this.ngramSize = 1;
    this.maxWords = 150;
    this.minWeight = 0;
    this.spiral = 'archimedean';
    this.padding = 2;
    this.collisionMode = 'box';
    this.rotationMode = 'orthogonal';
    this.rotationProbability = 0.25;
    this.shape = 'ellipse';
    this.overflowStrategy = 'shrink';
    this.centerX = 0;
  }
}
