// Loads every lazy part of <war-grid> up front, so options apply at once.
import * as changes from './element-changes.js';
import * as grouping from './element-grouping.js';
import * as tree from './element-tree.js';
import * as validation from './element-validation.js';
import { provideGridFeatures } from './element.js';

provideGridFeatures({ validation, changes, grouping, tree });

export * from './element.js';
