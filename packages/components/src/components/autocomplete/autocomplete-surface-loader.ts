import { createUseLoader } from '../../base/use-loader.js';
import type * as Surface from './autocomplete-surface.js';

/** The code of the open list that the first paint does not need. */
export const autocompleteSurface = createUseLoader<typeof Surface>(
  () => import('./autocomplete-surface.js'),
  'war-autocomplete',
);
