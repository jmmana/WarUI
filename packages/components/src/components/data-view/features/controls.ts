import { registerDataViewFeatures } from '../features.js';
import { renderChips, renderToolbar } from '../controls-render.js';

registerDataViewFeatures({ renderChips, renderToolbar });

// Taking the values by name keeps the module, which registers itself, in a bundle.
export const controlParts = [renderChips, renderToolbar] as const;
