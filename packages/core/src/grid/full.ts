// Loads every lazy part of <war-grid> up front, so options apply at once.
import * as validation from './element-validation.js';
import { provideGridFeatures } from './element.js';

provideGridFeatures({ validation });

export * from './element.js';
